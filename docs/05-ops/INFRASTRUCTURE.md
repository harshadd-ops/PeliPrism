# Infrastructure & Cloud Architecture
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [CI/CD](./CICD.md) · [Deployment](./DEPLOYMENT.md) · [Observability](./OBSERVABILITY.md) · [Cost](./COST.md)

---

## 1. Architectural Posture: Zero-Cloud Core by Design

PeliPrism AR follows an **air-gapped, device-first infrastructure model** (`ADR-0001`, `ADR-0006`):

- **MVP (Hackathon Prototype): 100% Air-Gapped On-Device (`₹0 / month` Cloud Spend).**
  All spatial perception (`StandInHazardSource` in Lens Studio Preview or `WorldQueryHazardSource` on `SPECS 27`), Minkowski swept-AABB TTC calculation (`M-01`), retinal projection (`Z = 110 cm`), audio synthesis, and `TelemetryRingBuffer` (`E-08`) run **strictly on-device**. There are **zero cloud servers, zero cloud databases, zero outbound network calls, zero bystander camera uploads, and zero PHI stored**.
- **v1 (Production Optional Clinic Companion): GCP `asia-south1` (Mumbai, India).**
  When clinics (e.g., LVPEI, Aravind, Sankara Nethralaya) opt into prescribing `CalibrationProfile` presets (`E-07`), managing verifiable DPDP/HIPAA consent (`E-10`), or collecting anonymized IRB mobility-trial metrics (`API-05`–`API-08`), the optional lightweight backend runs in **Google Cloud Platform `asia-south1` (Mumbai)** with encrypted DR backups in **`asia-south2` (Delhi)**. Crucially, **if the cloud goes completely offline, the wearer's AR mobility protection continues operating at 100% fidelity with zero degradation.**

---

## 2. MVP Workstation & Hardware Infrastructure

| Component | Exact Specification | Role in MVP | Cost |
| :--- | :--- | :--- | :--- |
| **Target AR Hardware** | **Snap `SPECS 27`** (`132g`, `51°` waveguide FOV, on-device SLAM & depth) | Production / hardware parity target (`F-09`) | `$400` (`~₹34,000`) hardware unit |
| **Primary Dev & Demo Runtime** | Windows 11 / macOS workstation, **Lens Studio `5.23.2`** *(hard pinned, `R-07`)*, GPU `>= 6 GB VRAM` | Preview Mode (`37°×32°` FOV), 1:1 cm `TunnelCourseStandIn`, 6/6 LEAF test runner | Existing developer hardware (`₹0` cloud) |
| **Unit Test & CI Runtime** | **Node.js `26.13.1 LTS`**, **Vitest `5.1.2`**, GitHub Actions (`ubuntu-latest`) | 24 Core kinematic/property tests, boundary guards, security scans | `₹0` (GitHub Actions free public-repo minutes) |
| **Demo Capture Pipeline** | **OBS Studio 31.x** (1080p60, NVENC H.264 `12 Mbps`) + YouTube | `< 3:00` public submission video (`0:00–0:10` Preview + uncut 45s traversal) | `₹0` |

---

## 3. v1 Production Network & Trust-Boundary Diagram (GCP `asia-south1`)

```mermaid
flowchart TB
    subgraph DEVICE["Trust Zone 1: On-Device Air-Gapped Safety Boundary (SPECS 27 Glasses)"]
        direction TB
        CORE["M-01 PeliPrismEngine\n(Deterministic TS, <0.20 ms/frame)\n• Zero network dependency\n• Zero cloud PHI"]
        LOCAL_DB["Encrypted Local Store\n(E-07 CalibrationProfile)\n(E-08 256-slot TelemetryRingBuffer)"]
        VOICE["Optional Stationary Voice (F-11)\nHard-gated: v_head < 10 cm/s"]
        CORE --- LOCAL_DB
    end

    subgraph EDGE["Trust Zone 2: Public Edge & Optional AI Gateway"]
        RSG["Snap Remote Service Gateway\n(mTLS + Rate Limited)"]
        GEMINI["M-02 Google Gemini Live\n(Stationary scene readout only;\nNEVER drives collision cues)"]
        ARMOR["GCP Cloud Armor WAF\n(OWASP CRS + Geo/Rate Limit\n+ DDoS Protection)"]
        LB["Global External HTTPS LB\n(TLS 1.3 Only, HSTS, OIDC JWT)"]
    end

    subgraph GCP_MUMBAI["Trust Zone 3: GCP asia-south1 (Mumbai) — India Data Residency"]
        direction TB
        subgraph VPC["Private VPC (peliprism-prod-vpc, No Public DB IPs)"]
            RUN["Cloud Run v2 (Serverless)\npeliprism-companion-api\n• API-05 /v1/health\n• API-06 /v1/profiles\n• API-07 /v1/sessions/telemetry\n• API-08 /v1/consent & erasure"]
            SQL[("Cloud SQL PostgreSQL 16\nPrivate IP Only (VPC Peering)\n• Regional HA (2 Zones)\n• CMEK Disk Encryption\n• Automated PITR Backups")]
            RUN -->|"Private Service Connect\nTLS 1.3 + IAM Auth"| SQL
        end

        KMS["Cloud KMS (asia-south1)\nCustomer-Managed Keys (CMEK)\n90-Day Auto Rotation"]
        SM["Secret Manager (asia-south1)\nDB & OIDC Signing Secrets"]
        LOGS["Cloud Logging WORM Bucket\n(asia-south1, 180-Day Lock)\nCERT-In Apr 2022 Compliant"]

        SQL -.->|"CMEK Encrypt"| KMS
        RUN -.->|"Mount Secrets"| SM
        RUN -->|"PII-Redacted Audit Logs"| LOGS
    end

    subgraph GCP_DELHI["Trust Zone 4: GCP asia-south2 (Delhi) — Encrypted DR"]
        DR_BAK[("Cross-Region Encrypted\nBackup Vault (CMEK)\nRPO <= 15m | RTO <= 1h")]
    end

    LOCAL_DB -.->|"Opt-In Clinic Sync Only\n(HTTPS TLS 1.3, E-07/E-10)"| ARMOR
    VOICE -.->|"Opt-In Stationary Only"| RSG --> GEMINI
    ARMOR --> LB -->|"Serverless VPC Connector"| RUN
    SQL -.->|"Encrypted Daily Snapshot +\nWAL Archive"| DR_BAK
```

---

## 4. Cloud Region & Data Residency Rationale

| Requirement | Implementation | Regulatory Alignment |
| :--- | :--- | :--- |
| **Primary Compute & Storage Region** | **GCP `asia-south1` (Mumbai, 3 availability zones)** | Satisfies **India DPDP Act 2023** & **ABDM/Health Data Management Policy** local storage expectations; `< 25 ms` RTT from Pune, Hyderabad, Chennai, Bengaluru, and Mumbai eye institutes. |
| **Disaster Recovery Region** | **GCP `asia-south2` (Delhi)** | Keeps all encrypted backup copies strictly inside Indian sovereign borders (zero cross-border transfer of `E-10` clinical consent records). |
| **Log Residency & Immutability** | **Cloud Logging custom bucket locked to `asia-south1` for 180 days** | Directly satisfies **CERT-In Directions (28 April 2022)** requiring 180-day ICT log preservation within Indian jurisdiction. |
| **Zero-Cloud Mobility Guarantee** | `M-01` runs locally on `SPECS 27` (`API-01`–`API-04` are in-process TypeScript ports) | Eliminates cellular/Wi-Fi dependency (`< 20 ms` motion-to-photon latency) and protects patients in basements, elevators, and low-connectivity clinics. |

---

## 5. Infrastructure as Code (Terraform Outline for v1)

All v1 cloud resources live under `infra/terraform/` (currently placeholder `infra/.gitkeep` in MVP) using **Terraform `>= 1.9`** and the official `hashicorp/google ~> 6.0` provider, with remote state stored in a versioned, CMEK-encrypted GCS bucket in `asia-south1`.

### Directory Layout (`v1`)

```text
infra/
├── Dockerfile.companion          # Multi-stage distroless Node 26.13.1 container
└── terraform/
    ├── versions.tf               # Terraform >= 1.9, google ~> 6.0, GCS backend
    ├── variables.tf              # project_id, region="asia-south1", env
    ├── kms.tf                    # Keyring + 90-day rotating CMEK keys
    ├── network.tf                # VPC, private subnet, Serverless VPC connector, Cloud Armor
    ├── database.tf               # Cloud SQL Postgres 16 (Private IP, HA, PITR, CMEK)
    ├── cloud_run.tf              # peliprism-companion-api + db-migrate Job
    └── observability.tf          # 180-day WORM CERT-In log bucket + uptime/billing alerts
```

### Representative IaC Blueprint (`infra/terraform/main.tf` — v1 Reference)

```hcl
terraform {
  required_version = ">= 1.9.0"
  required_providers {
    google = { source = "hashicorp/google", version = "~> 6.0" }
  }
}

provider "google" {
  project = var.project_id
  region  = "asia-south1" # Mumbai — India Data Residency
}

# 1. Customer-Managed Encryption Key (90-day rotation)
resource "google_kms_key_ring" "peliprism" {
  name     = "peliprism-${var.env}-kr"
  location = "asia-south1"
}

resource "google_kms_crypto_key" "db_cmek" {
  name            = "peliprism-sql-cmek"
  key_ring        = google_kms_key_ring.peliprism.id
  rotation_period = "7776000s" # 90 days
}

# 2. Cloud SQL PostgreSQL 16 (Private IP only, Regional HA, CMEK, PITR)
resource "google_sql_database_instance" "companion_pg" {
  name                = "peliprism-pg-${var.env}"
  database_version    = "POSTGRES_16"
  region              = "asia-south1"
  encryption_key_name = google_kms_crypto_key.db_cmek.id
  deletion_protection = var.env == "prod"

  settings {
    tier              = var.env == "prod" ? "db-custom-2-7680" : "db-f1-micro"
    availability_type = var.env == "prod" ? "REGIONAL" : "ZONAL"
    disk_autoresize   = true

    ip_configuration {
      ipv4_enabled    = false
      private_network = google_compute_network.vpc.id
      ssl_mode        = "ENCRYPTED_ONLY"
    }

    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
      location                       = "asia-south2" # Encrypted India DR vault (Delhi)
      transaction_log_retention_days = 7
      backup_retention_settings { retained_backups = 30 }
    }
  }
}

# 3. Cloud Run v2 Companion API (API-05 to API-08)
resource "google_cloud_run_v2_service" "companion_api" {
  name     = "peliprism-companion-api"
  location = "asia-south1"
  ingress  = "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER"

  template {
    service_account = google_service_account.companion_run.email
    scaling {
      min_instance_count = var.env == "prod" ? 1 : 0
      max_instance_count = 20
    }
    vpc_access {
      connector = google_vpc_access_connector.serverless.id
      egress    = "PRIVATE_RANGES_ONLY"
    }
    containers {
      image = "asia-south1-docker.pkg.dev/${var.project_id}/peliprism/companion:${var.image_tag}"
      ports { container_port = 8787 }
      resources { limits = { cpu = "1", memory = "512Mi" } }
      liveness_probe { http_get { path = "/v1/health" } }
    }
  }
}

# 4. CERT-In 180-Day Immutable WORM Audit Log Bucket (asia-south1)
resource "google_logging_project_bucket_config" "certin_180d" {
  project        = var.project_id
  location       = "asia-south1"
  bucket_id      = "peliprism-certin-audit-180d"
  retention_days = 180
  locked         = var.env == "prod"
}
```

---

## 6. Container Hardening, Scaling & Encrypted Backups (v1)

### Container Hardening (`infra/Dockerfile.companion`)
- **Base Image:** Multi-stage build compiling TypeScript `5.8.x` on `node:26.13.1-alpine`, copying compiled JS into `gcr.io/distroless/nodejs26-debian12:nonroot` (no shell, no package manager, non-root UID `65532`).
- **Supply-Chain Integrity:** Image signed with Sigstore Cosign + CycloneDX SBOM attached in Artifact Registry; scanned with Trivy (`CRITICAL/HIGH` fail build).
- **Runtime Posture:** Read-only root filesystem, dropped Linux capabilities, `512 MiB` RAM cap, `/v1/health` (`API-05`) startup and liveness probes.

### Scaling Strategy Across Growth Tiers

| Tier (Active Patients) | On-Device `M-01` Scaling | Cloud Run (`asia-south1`) | Cloud SQL Postgres 16 | Expected Peak API RPS |
| :--- | :--- | :--- | :--- | :--- |
| **MVP / Pilot (100 users)** | Infinite (100% local) | Scale-to-zero (`min=0, max=2`, `512 MiB`) | `db-f1-micro` (single zone, encrypted) | `< 1 RPS` |
| **Clinical Scale (10,000 users)** | Infinite (100% local) | `min=1, max=10` (prevents cold starts during clinic hours) | `db-custom-2-7680` Regional HA + PgBouncer | `~15 RPS` |
| **National Scale (1,000,000 users)** | Infinite (100% local) | `min=4, max=100` (`asia-south1` + `asia-south2` active-active LB) | `db-custom-8-32768` Regional HA + 2 Read Replicas + Cloud Memorystore cache | `~600 RPS` |

### Backup, Encryption & Key Management
- **Encryption at Rest:** AES-256 via GCP Cloud KMS CMEK (`asia-south1`) with automatic 90-day key rotation for Cloud SQL disks, backups, and GCS exports.
- **Encryption in Transit:** TLS 1.3 enforced end-to-end (`ENCRYPTED_ONLY` on Cloud SQL, HSTS preload on Load Balancer, strict certificate pinning on v1 Clinic Companion mobile/glasses client).
- **Backup Schedule & DR:** Automated daily encrypted Cloud SQL snapshots (30-day retention) + continuous WAL archiving (7-day Point-in-Time Recovery) replicated to **`asia-south2` (Delhi)**. Quarterly automated restore drills validate **`RPO <= 15 minutes`** and **`RTO <= 1 hour`**.

---

## 7. Cost-Saving with Sponsor Credits & Non-Dilutive Programs

| Program / Credit Source | Eligibility & Scope | Value | How PeliPrism AR Uses It |
| :--- | :--- | :--- | :--- |
| **Air-Gapped On-Device Design (`ADR-0006`)** | MVP + v1 Core | Saves `100%` of real-time inference/streaming cloud spend | `₹0/month` for MVP and `₹0/patient` marginal core cloud cost at any scale |
| **Snap Spectacles / Learn SPECS Developer Program** | Round 2 Hackathon (`Challenge 32079`) + Lens Creator Grants | Hackathon prizes + hardware dev kits (`SPECS 27`) | Funds physical hardware bench validation (`F-09`) and clinical pilot glasses |
| **Google Cloud Free Tier + Google for Startups Cloud Program** | Early-stage startup / health-tech AI | `$300` Free Trial → `$2,000` (Start) → up to `$200,000` (Scale) | Covers 100% of GCP `asia-south1` Cloud Run, Cloud SQL, Cloud Logging, and Gemini Live (`M-02`) sandbox/pilot costs for 24 months |
| **GitHub Actions (Public Repo)** | Open-source hackathon & research core | Unlimited free standard Linux runner minutes | Runs `ci.yml` + `security.yml` at `₹0/month` |
| **BIRAC BIG / MeitY Startup Hub / Startup India Seed Fund** | Indian MedTech / Assistive Tech DPIIT startup | `₹20 Lakh – ₹50 Lakh` non-dilutive grant | Funds ISO 13485 QMS, CDSCO Class A/B submission, and LVPEI/Aravind clinical mobility trials |
