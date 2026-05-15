package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	"github.com/jung-kurt/gofpdf"
)

type studentResponse struct {
	Data studentData `json:"data"`
}

type studentData struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	ClassID   string `json:"classId"`
	CreatedAt string `json:"createdAt"`
	UpdatedAt string `json:"updatedAt"`
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, falling back to environment")
	}

	backendURL := os.Getenv("BACKEND_URL")
	if backendURL == "" {
		log.Fatal("BACKEND_URL is required")
	}

	router := mux.NewRouter()
	router.Use(loggingMiddleware)
	router.Use(corsMiddleware)
	router.HandleFunc("/api/v1/students/{id}/report", reportHandler(backendURL)).Methods("GET", "OPTIONS")
	router.HandleFunc("/health", healthCheck).Methods("GET")

	port := os.Getenv("PORT")
	if port == "" {
		port = "4001"
	}

	log.Printf("PDF service listening on port %s", port)
	if err := http.ListenAndServe(":"+port, router); err != nil {
		log.Fatal(err)
	}
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := os.Getenv("FRONTEND_URL")
		if origin == "" {
			origin = "*"
		}
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		log.Printf("%s %s %s", r.Method, r.RequestURI, r.RemoteAddr)
		next.ServeHTTP(w, r)
		log.Printf("Request completed in %v", time.Since(start))
	})
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprintf(w, `{"status":"healthy","service":"pdf-report-generator"}`)
}

func reportHandler(backendURL string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		studentID := vars["id"]
		if studentID == "" {
			http.Error(w, "student id is required", http.StatusBadRequest)
			return
		}

		// forward auth from the original request or from query param
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			if token := r.URL.Query().Get("token"); token != "" {
				authHeader = "Bearer " + token
			}
		}

		target := fmt.Sprintf("%s/api/students/%s", backendURL, studentID)
		req, err := http.NewRequest("GET", target, nil)
		if err != nil {
			http.Error(w, "Failed to build request", http.StatusInternalServerError)
			return
		}

		if authHeader != "" {
			req.Header.Set("Authorization", authHeader)
		}

		client := http.Client{Timeout: 10 * time.Second}
		resp, err := client.Do(req)
		if err != nil {
			log.Printf("backend request failed: %v", err)
			http.Error(w, "Unable to fetch student details", http.StatusBadGateway)
			return
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			http.Error(w, "Student not available", resp.StatusCode)
			return
		}

		var payload studentResponse
		if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
			log.Printf("invalid json payload: %v", err)
			http.Error(w, "Invalid response from backend", http.StatusInternalServerError)
			return
		}

		pdfBytes, err := buildPdf(payload.Data)
		if err != nil {
			log.Printf("pdf generation error: %v", err)
			http.Error(w, "Unable to generate report", http.StatusInternalServerError)
			return
		}

		safeName := strings.ReplaceAll(payload.Data.Name, " ", "-")
		w.Header().Set("Content-Type", "application/pdf")
		w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=%s-report.pdf", safeName))
		w.WriteHeader(http.StatusOK)
		if _, err := w.Write(pdfBytes); err != nil {
			log.Printf("failed to write pdf response: %v", err)
		}
	}
}

func buildPdf(student studentData) ([]byte, error) {
	pdf := gofpdf.New("P", "mm", "A4", "")
	pdf.SetMargins(15, 15, 15)
	pdf.AddPage()

	// header bar
	pdf.SetFillColor(25, 118, 210)
	pdf.Rect(0, 0, 210, 35, "F")
	pdf.SetTextColor(255, 255, 255)
	pdf.SetFont("Helvetica", "B", 20)
	pdf.SetXY(15, 10)
	pdf.Cell(0, 10, "Student Report")
	pdf.Ln(20)

	// reset text color
	pdf.SetTextColor(0, 0, 0)
	pdf.SetY(45)

	// student info section
	pdf.SetFont("Helvetica", "B", 14)
	pdf.Cell(0, 8, "Student Information")
	pdf.Ln(12)

	pdf.SetFont("Helvetica", "", 11)
	addField(pdf, "Name", student.Name)
	addField(pdf, "Email", student.Email)
	addField(pdf, "Class ID", student.ClassID)
	addField(pdf, "Student ID", student.ID)
	addField(pdf, "Created At", student.CreatedAt)
	addField(pdf, "Last Updated", student.UpdatedAt)

	pdf.Ln(10)

	// separator
	pdf.SetDrawColor(200, 200, 200)
	pdf.Line(15, pdf.GetY(), 195, pdf.GetY())
	pdf.Ln(8)

	pdf.SetFont("Helvetica", "I", 9)
	pdf.SetTextColor(120, 120, 120)
	pdf.MultiCell(0, 5, "This report was generated automatically by the Student Management System report service. Data sourced from the backend API.", "", "L", false)

	buf, err := pdf.OutputBytes()
	if err != nil {
		return nil, err
	}
	return buf, nil
}

func addField(pdf *gofpdf.Fpdf, label, value string) {
	pdf.SetFont("Helvetica", "B", 11)
	pdf.Cell(45, 8, label+":")
	pdf.SetFont("Helvetica", "", 11)
	pdf.Cell(0, 8, value)
	pdf.Ln(9)
}
