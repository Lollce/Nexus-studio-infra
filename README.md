# Projet-Fil-Rouge
# 🎮 NEXUS STUDIO — Infrastructure Hybride GaaS

> **Document d'Architecture Technique · Infrastructure Multijoueur en ligne**  
> Projet BTS/Bachelor · Infrastructure Hybride On-Premise / Cloud AWS

---

## 📋 Présentation du Projet

**Nexus Studio** est un studio de développement de jeux vidéo indépendant qui s'apprête à lancer son premier grand jeu multijoueur en ligne selon le modèle **Games as a Service (GaaS)**.

Ce dépôt contient l'intégralité de la documentation technique, des schémas d'architecture et des configurations d'infrastructure nécessaires au déploiement de la plateforme de jeu mondiale.



## 🏗️ Architecture Globale

Vue d’ensemble en trois périmètres : **accès distant**, **cloud public studio** et **site local (on-premise)**. Les joueurs et les administrateurs n’empruntent pas les mêmes chemins ; le VPN relie à la fois le cloud et le firewall du site.

### Schéma logique

```
┌──────────────────────── ACCÈS DISTANT ────────────────────────┐
│  Internet                                                     │
│     ├──► Trafic joueur ──────────────────────► Cloud (LB)     │
│     └──► VPN client-to-site ──┬──► VPN cloud (10.20.0.0/16)   │
│                               └──► Firewall on-premise        │
└───────────────────────────────────────────────────────────────┘

┌────────────── CLOUD PUBLIC STUDIO — 10.20.0.0/16 ─────────────┐
│  Load balancer (entrée trafic joueur)                         │
│         ├──► Serveur 1 (applicatif)                           │
│         └──► Instance API                                     │
│  VPN site-à-site / accès distant ──► Instance API             │
│  Instance API / Serveur 1 ──► Cloud BDD ◄──► Cloud BDD SQL    │
│  Cloud BDD ──► Sauvegarde (Backup)                            │
└───────────────────────────────────────────────────────────────┘

┌────────────── ON-PREMISE — 10.10.0.0/16 ──────────────────────┐
│  Internet / VPN ──► Firewall ──► Switch cœur de réseau         │
│         ├── VLAN 10 — Postes développement                   │
│         ├── VLAN 20 — Administration IT                      │
│         └── VLAN 30 — Stockage NAS & Git local                 │
└───────────────────────────────────────────────────────────────┘
```

### Résumé des flux

| Origine | Destination | Rôle |
|---------|-------------|------|
| Internet | Load balancer cloud | Trafic joueur vers l’applicatif et l’API |
| VPN | VPN cloud + API | Accès opérateurs / administration vers le cloud |
| Internet / VPN | Firewall on-premise | Périmètre du site local |
| Switch cœur | VLAN 10 / 20 / 30 | Segmentation dev, IT, stockage & dépôt Git |

---

## 📁 Structure du Dépôt

```
nexus-studio-infra/
│
├── 📄 README.md                    ← Ce fichier
│
├── 📂 docs/                        ← Documentation technique
│   ├── DAT_Nexus_Studio_v1.0.docx  ← Document d'Architecture Technique
│   ├── besoins-fonctionnels.md     ← Cahier des besoins
│   ├── schema-reseau.drawio        ← Schéma réseau complet
│   └── PRA_plan-reprise.md         ← Plan de Reprise d'Activité
│
├── 📂 terraform/                   ← Infrastructure as Code (AWS)
│   ├── modules/
│   │   ├── gamelift/               ← Serveurs de jeu
│   │   ├── rds/                    ← Base de données PostgreSQL
│   │   ├── eks/                    ← Cluster Kubernetes
│   │   └── network/                ← VPC, sous-réseaux, security groups
│   ├── envs/
│   │   ├── staging/
│   │   └── production/
│   └── variables.tf
│
├── 📂 kubernetes/                  ← Manifests Kubernetes
│   ├── auth-service/
│   ├── matchmaking/
│   ├── leaderboard/
│   ├── shop-service/
│   └── telemetry-ingest/
│
├── 📂 scripts/                     ← Scripts d'automatisation
│   ├── deploy.sh
│   ├── backup-nas.sh
│   └── failover-test.sh
│
└── 📂 .github/                     ← CI/CD GitHub Actions
    └── workflows/
        ├── ci.yml                  ← Tests + Build Docker
        └── deploy.yml              ← Déploiement staging/prod
```

---

## 🛠️ Stack Technique

### On-Premise (Locaux)
| Composant | Technologie | Usage |
|-----------|-------------|-------|
| Réseau | Cisco Catalyst 40G/10G | LAN ultra-performant |
| Stockage | QNAP NAS Enterprise | Assets 3D, builds (RAID 6) |
| VPN | WireGuard + MFA | Accès freelances & QA |
| Firewall | pfSense / FortiGate HA | Sécurité périmétrique |

### Cloud AWS
| Service AWS | Usage |
|-------------|-------|
| **GameLift + FlexMatch** | Serveurs de jeu + matchmaking |
| **EKS (Kubernetes)** | Orchestration des microservices |
| **RDS PostgreSQL Multi-AZ** | Comptes joueurs, transactions |
| **Amazon Keyspaces (Cassandra)** | Télémétrie temps réel |
| **ElastiCache Redis** | Sessions, leaderboards, cache |
| **Cognito** | Authentification des joueurs |
| **Shield Advanced + WAF** | Protection Anti-DDoS |
| **CloudFront** | CDN mondial, distribution des patches |
| **S3 + Glacier** | Sauvegardes et archives |

### DevOps & Sécurité
| Outil | Usage |
|-------|-------|
| **Terraform** | Infrastructure as Code |
| **GitHub Actions** | Pipeline CI/CD |
| **Docker + Helm** | Conteneurisation des services |
| **Wazuh** | SIEM — supervision sécurité |
| **HashiCorp Vault** | Gestion des secrets |
| **Prometheus + Grafana** | Monitoring & observabilité |

---

## 🔒 Sécurité

Ce projet applique les principes **Zero Trust** :

- ✅ Authentification MFA obligatoire pour tous les accès
- ✅ Accès au code source conditionné par l'identité (jamais par l'IP)
- ✅ Chiffrement AES-256 at-rest + TLS 1.3 in-transit sur toutes les bases de données
- ✅ Protection Anti-DDoS multi-couches (AWS Shield Advanced + WAF + CloudFront)
- ✅ Audit log complet de tous les accès (rétention 12 mois)
- ✅ Conformité RGPD : pseudonymisation, droit à l'oubli, registre de traitement

