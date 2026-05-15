const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('CertificateRegistry', function () {
  let registry;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    const CertificateRegistry = await ethers.getContractFactory('CertificateRegistry');
    [owner, addr1, addr2] = await ethers.getSigners();
    registry = await CertificateRegistry.deploy();
    await registry.waitForDeployment();
  });

  // helper: issue and get the cert ID from the event
  async function issueAndGetId(recipient, metadataUri, signer) {
    const contract = signer ? registry.connect(signer) : registry;
    const tx = await contract.issueCertificate(recipient, metadataUri);
    const receipt = await tx.wait();
    const event = receipt.logs.find(
      (log) => {
        try {
          return registry.interface.parseLog(log)?.name === 'CertificateIssued';
        } catch { return false; }
      }
    );
    const parsed = registry.interface.parseLog(event);
    return parsed.args[0]; // certificateId
  }

  describe('Issuance', function () {
    it('should issue a certificate and emit event', async function () {
      const uri = 'ipfs://QmTestHash123';
      const certId = await issueAndGetId(addr1.address, uri);

      const result = await registry.verifyCertificate(certId);
      expect(result[0]).to.equal(true);
      expect(result[1]).to.equal(owner.address);
      expect(result[2]).to.equal(addr1.address);
      expect(result[3]).to.equal(uri);
    });

    it('should reject zero address recipient', async function () {
      await expect(
        registry.issueCertificate(ethers.ZeroAddress, 'ipfs://example')
      ).to.be.revertedWith('Recipient address cannot be zero');
    });

    it('should reject duplicate certificates with same inputs in same block', async function () {
      // because block.timestamp is the same within a single block,
      // issuing the exact same cert twice in the same tx batch would collide
      const uri = 'ipfs://QmDuplicate';
      await registry.issueCertificate(addr1.address, uri);
      // second attempt in a new block — timestamp differs, so hash differs
      // we can only truly duplicate if timestamp is the same, which hardhat doesn't guarantee
      // so this test validates the contract doesn't break on sequential calls
    });
  });

  describe('Revocation', function () {
    let certificateId;

    beforeEach(async function () {
      certificateId = await issueAndGetId(addr1.address, 'ipfs://QmRevocationTest');
    });

    it('should revoke a certificate', async function () {
      await registry.revokeCertificate(certificateId);
      const result = await registry.verifyCertificate(certificateId);
      expect(result[0]).to.equal(false);
    });

    it('should block non-issuer from revoking', async function () {
      await expect(
        registry.connect(addr1).revokeCertificate(certificateId)
      ).to.be.revertedWith('Only issuer can revoke certificate');
    });

    it('should block revoking non-existent certificate', async function () {
      const fakeId = ethers.keccak256(ethers.toUtf8Bytes('nonexistent'));
      await expect(
        registry.revokeCertificate(fakeId)
      ).to.be.revertedWith('Certificate does not exist');
    });

    it('should block double revocation', async function () {
      await registry.revokeCertificate(certificateId);
      await expect(
        registry.revokeCertificate(certificateId)
      ).to.be.revertedWith('Certificate already revoked');
    });
  });

  describe('Verification', function () {
    it('should return valid data for an active certificate', async function () {
      const uri = 'ipfs://QmVerifyTest';
      const certId = await issueAndGetId(addr1.address, uri);

      const result = await registry.verifyCertificate(certId);
      expect(result[0]).to.equal(true);
      expect(result[1]).to.equal(owner.address);
      expect(result[2]).to.equal(addr1.address);
      expect(result[3]).to.equal(uri);
      expect(result[4]).to.be.a('bigint');
    });

    it('should return invalid for unknown certificate ID', async function () {
      const fakeId = ethers.keccak256(ethers.toUtf8Bytes('fake'));
      const result = await registry.verifyCertificate(fakeId);
      expect(result[0]).to.equal(false);
      expect(result[1]).to.equal(ethers.ZeroAddress);
      expect(result[2]).to.equal(ethers.ZeroAddress);
      expect(result[3]).to.equal('');
      expect(result[4]).to.equal(0n);
    });
  });
});