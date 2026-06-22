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

