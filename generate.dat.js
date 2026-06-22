const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
    ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
    TableOfContents, UnderlineType
  } = require('docx');
  const fs = require('fs');
  
  // Colors
  const DARK_BLUE = "1B3A5C";
  const MID_BLUE  = "2E75B6";
  const LIGHT_BLUE= "D5E8F0";
  const ACCENT    = "E8F4FD";
  const GRAY_BG   = "F2F2F2";
  const WHITE     = "FFFFFF";
  const DARK_TEXT = "1A1A2E";
  const MID_GRAY  = "595959";
  
  const border = { style: BorderStyle.SINGLE, size: 1, color: "C0D4E8" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
  
  function h1(text) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text, font: "Arial", size: 36, bold: true, color: DARK_BLUE })],
      spacing: { before: 400, after: 200 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: MID_BLUE, space: 1 } }
    });
  }
  
  function h2(text) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new TextRun({ text, font: "Arial", size: 28, bold: true, color: MID_BLUE })],
      spacing: { before: 320, after: 160 }
    });
  }
  
  function h3(text) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_3,
      children: [new TextRun({ text, font: "Arial", size: 24, bold: true, color: DARK_BLUE })],
      spacing: { before: 240, after: 120 }
    });
  }
  
  function para(text, options = {}) {
    return new Paragraph({
      children: [new TextRun({ text, font: "Arial", size: 22, color: DARK_TEXT, ...options })],
      spacing: { before: 60, after: 60 },
      alignment: AlignmentType.JUSTIFIED
    });
  }
  
  function bullet(text, bold = false) {
    return new Paragraph({
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text, font: "Arial", size: 22, color: DARK_TEXT, bold })],
      spacing: { before: 40, after: 40 }
    });
  }
  
  function subbullet(text) {
    return new Paragraph({
      numbering: { reference: "subbullets", level: 0 },
      children: [new TextRun({ text, font: "Arial", size: 20, color: MID_GRAY })],
      spacing: { before: 20, after: 20 }
    });
  }
  
  function infoBox(label, text) {
    return new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [1800, 7560],
      rows: [new TableRow({
        children: [
          new TableCell({
            borders,
            width: { size: 1800, type: WidthType.DXA },
            shading: { fill: MID_BLUE, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 140, right: 140 },
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 20, bold: true, color: WHITE })], alignment: AlignmentType.CENTER })]
          }),
          new TableCell({
            borders,
            width: { size: 7560, type: WidthType.DXA },
            shading: { fill: ACCENT, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text, font: "Arial", size: 22, color: DARK_TEXT })], alignment: AlignmentType.JUSTIFIED })]
          })
        ]
      })]
    });
  }
  
  function sectionTable(headers, rows, colWidths) {
    const totalWidth = colWidths.reduce((a, b) => a + b, 0);
    const headerRow = new TableRow({
      tableHeader: true,
      children: headers.map((h, i) => new TableCell({
        borders,
        width: { size: colWidths[i], type: WidthType.DXA },
        shading: { fill: DARK_BLUE, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: h, font: "Arial", size: 20, bold: true, color: WHITE })], alignment: AlignmentType.CENTER })]
      }))
    });
  
    const dataRows = rows.map((row, ri) => new TableRow({
      children: row.map((cell, ci) => new TableCell({
        borders,
        width: { size: colWidths[ci], type: WidthType.DXA },
        shading: { fill: ri % 2 === 0 ? WHITE : GRAY_BG, type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: cell, font: "Arial", size: 20, color: DARK_TEXT })] })]
      }))
    }));
  
    return new Table({
      width: { size: totalWidth, type: WidthType.DXA },
      columnWidths: colWidths,
      rows: [headerRow, ...dataRows]
    });
  }
  
  function spacer(size = 200) {
    return new Paragraph({ children: [new TextRun("")], spacing: { before: size, after: 0 } });
  }
  
  function pageBreak() {
    return new Paragraph({ children: [new PageBreak()] });
  }
  
  // ─── COVER PAGE ───────────────────────────────────────────────────────────────
  const coverPage = [
    spacer(800),
    new Paragraph({
      children: [new TextRun({ text: "DOCUMENT D'ARCHITECTURE TECHNIQUE", font: "Arial", size: 52, bold: true, color: DARK_BLUE })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 120 }
    }),
    new Paragraph({
      children: [new TextRun({ text: "DAT v1.0", font: "Arial", size: 40, bold: true, color: MID_BLUE })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 80 }
    }),
    spacer(80),
    new Paragraph({
      children: [new TextRun({ text: "NEXUS STUDIO", font: "Arial", size: 64, bold: true, color: DARK_BLUE })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 }
    }),
    new Paragraph({
      children: [new TextRun({ text: "Infrastructure Hybride – Jeu Multijoueur GaaS", font: "Arial", size: 28, color: MID_GRAY, italics: true })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 400 }
    }),
    new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: MID_BLUE, space: 1 } },
      children: [new TextRun("")],
      spacing: { before: 0, after: 400 }
    }),
    spacer(200),
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [3120, 6240],
      rows: [
        ["Projet", "Nexus Studio – Jeu Multijoueur en ligne (GaaS)"],
        ["Référence", "DAT-NEXUS-001"],
        ["Version", "1.0 – Initial Release"],
        ["Date", "2025"],
        ["Statut", "En cours de validation"],
        ["Auteur", "Équipe Infrastructure Nexus Studio"],
        ["Classification", "CONFIDENTIEL – Usage interne uniquement"]
      ].map((row, i) => new TableRow({
        children: [
          new TableCell({
            borders,
            width: { size: 3120, type: WidthType.DXA },
            shading: { fill: i % 2 === 0 ? LIGHT_BLUE : ACCENT, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: row[0], font: "Arial", size: 22, bold: true, color: DARK_BLUE })] })]
          }),
          new TableCell({
            borders,
            width: { size: 6240, type: WidthType.DXA },
            shading: { fill: i % 2 === 0 ? WHITE : GRAY_BG, type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 140, right: 140 },
            children: [new Paragraph({ children: [new TextRun({ text: row[1], font: "Arial", size: 22, color: DARK_TEXT })] })]
          })
        ]
      }))
    }),
    pageBreak()
  ];
  
  // ─── SECTION 1 : CONTEXTE ─────────────────────────────────────────────────────
  const section1 = [
    h1("1. Contexte et Objectifs du Projet"),
    h2("1.1 Présentation de Nexus Studio"),
    para("Nexus Studio est un studio de développement de jeux vidéo indépendant qui s'apprête à lancer son premier grand jeu multijoueur en ligne, commercialisé selon le modèle « Games as a Service » (GaaS). Le studio dispose de locaux physiques hébergeant ses équipes de développement (artistes 3D, programmeurs, équipe QA), et doit simultanément construire une infrastructure capable de supporter des milliers — voire des millions — de joueurs simultanés à l'échelle mondiale."),
    spacer(80),
    h2("1.2 Enjeux et Contraintes"),
    para("Le lancement du jeu est prévu dans 6 mois. L'infrastructure actuelle ne peut pas absorber la charge attendue. Ce document définit l'architecture cible complète pour répondre aux enjeux suivants :"),
    spacer(40),
    bullet("Performance : latence < 50 ms par région pour les joueurs, débit LAN 10G/40G en local pour les équipes."),
    bullet("Résilience : RTO < 15 minutes, RPO < 5 minutes pour les bases de données joueurs."),
    bullet("Sécurité : Protection Zero Trust du code source, anti-DDoS, conformité RGPD."),
    bullet("Scalabilité : Capacité à passer de 0 à 500 000 joueurs simultanés lors du lancement."),
    bullet("Coût : Modèle hybride On-Premise / Cloud pour optimiser les coûts de bande passante."),
    spacer(80),
    h2("1.3 Périmètre du Document"),
    para("Ce DAT couvre l'intégralité des composants techniques de l'infrastructure Nexus Studio : réseau LAN/WAN, infrastructure on-premise (NAS/SAN), déploiement Cloud AWS, bases de données SQL et NoSQL, conteneurisation des services, sécurité et plan de reprise d'activité."),
    spacer(80),
    infoBox("Note importante", "Ce document constitue la référence technique principale du projet. Toute modification d'architecture doit faire l'objet d'une mise à jour versionnée de ce DAT et d'une validation par le responsable technique."),
    pageBreak()
  ];
  
  // ─── SECTION 2 : ARCHITECTURE GLOBALE ────────────────────────────────────────
  const section2 = [
    h1("2. Architecture Globale – Vue d'Ensemble"),
    h2("2.1 Modèle Hybride On-Premise / Cloud"),
    para("L'architecture retenue est un modèle hybride en trois zones distinctes, interconnectées par des liens sécurisés :"),
    spacer(80),
    sectionTable(
      ["Zone", "Composants", "Justification"],
      [
        ["Zone 1 – LAN Local", "Postes artistes, serveurs de build, NAS/SAN, switches 10G/40G", "Transfert d'assets 3D volumineux sans coût de bande passante Cloud"],
        ["Zone 2 – VPN/WAN", "Accès freelances, QA distants, tunnel vers AWS", "Sécurité des accès distants, connexion résiliente vers le Cloud"],
        ["Zone 3 – Cloud AWS", "Game Servers, bases de données, microservices, CDN", "Scalabilité mondiale, absorption des pics de charge au lancement"]
      ],
      [2200, 3800, 3360]
    ),
    spacer(120),
    h2("2.2 Flux de Données Principaux"),
    para("Les flux de données sont organisés en trois catégories :"),
    spacer(60),
    bullet("Flux de développement : Assets 3D et builds transitent en LAN entre postes et NAS/SAN (10G). Les builds validés sont poussés vers AWS via le pipeline CI/CD GitHub Actions."),
    bullet("Flux joueurs : Les clients de jeu se connectent aux Game Servers AWS via Internet. Le trafic est filtré par AWS CloudFront et Shield avant d'atteindre les serveurs."),
    bullet("Flux de télémétrie : Les événements de jeu (positions, stats, logs) sont envoyés en temps réel vers les bases NoSQL via Apache Kafka."),
    spacer(80),
    h2("2.3 Choix du Fournisseur Cloud"),
    para("Après comparaison des offres AWS, Azure et GCP, AWS a été retenu pour les raisons suivantes :"),
    spacer(60),
    sectionTable(
      ["Critère", "AWS", "Azure", "GCP"],
      [
        ["Service Game Server dédié", "GameLift (natif)", "PlayFab (tiers)", "Agones (open-source)"],
        ["Nombre de régions disponibles", "33 régions", "60+ régions", "37 régions"],
        ["Matchmaking intégré", "FlexMatch (natif)", "Oui (PlayFab)", "Manuel"],
        ["Anti-DDoS managé", "Shield Advanced", "DDoS Protection", "Cloud Armor"],
        ["Maturité gaming", "Très haute", "Haute", "Moyenne"],
        ["Coût estimé (lancement)", "Référence", "+5% env.", "-3% env."]
      ],
      [2800, 2100, 2230, 2230]
    ),
    spacer(80),
    infoBox("Décision retenue", "AWS est sélectionné comme fournisseur Cloud principal. Les régions de déploiement initiales sont : eu-west-1 (Irlande) pour l'Europe, us-east-1 (Virginie) pour l'Amérique du Nord, et ap-southeast-1 (Singapour) pour l'Asie-Pacifique."),
    pageBreak()
  ];
  
  // ─── SECTION 3 : RÉSEAU ───────────────────────────────────────────────────────
  const section3 = [
    h1("3. Architecture Réseau"),
    h2("3.1 Réseau Local (LAN) des Locaux"),
    h3("3.1.1 Topologie et Équipements"),
    para("Le réseau local est conçu pour supporter les contraintes de transfert des assets 3D (fichiers de 10 Go et plus) et des builds de jeu. L'architecture retenue est une topologie étoile à deux niveaux :"),
    spacer(60),
    bullet("Couche Core : 2 switches 40G en stack (ex. Cisco Catalyst 9500) pour la redondance. Connexion directe au NAS/SAN et aux serveurs de build."),
    bullet("Couche Accès : Switches 10G (ex. Cisco Catalyst 9300) pour les postes de travail artistes et programmeurs."),
    bullet("Câblage : Cat6A pour les postes clients (10G), fibre OM4 pour les liaisons inter-switch et connexion NAS."),
    spacer(80),
    h3("3.1.2 Segmentation par VLANs"),
    sectionTable(
      ["VLAN ID", "Nom", "Adressage", "Accès autorisé"],
      [
        ["VLAN 10", "Développeurs", "192.168.10.0/24", "NAS, Dépôt Git, Internet filtré"],
        ["VLAN 20", "Build Servers", "192.168.20.0/24", "NAS, Pipeline CI/CD, AWS"],
        ["VLAN 30", "QA / Tests", "192.168.30.0/24", "Serveurs de test, accès limité"],
        ["VLAN 40", "Administration", "192.168.40.0/24", "Accès complet (équipe infra)"],
        ["VLAN 50", "VoIP / IoT", "192.168.50.0/24", "Internet uniquement"],
        ["VLAN 99", "Management", "192.168.99.0/24", "Équipements réseau uniquement"]
      ],
      [1200, 1800, 2160, 4200]
    ),
    spacer(80),
    h2("3.2 Accès Distants et WAN"),
    h3("3.2.1 VPN pour Freelances et QA"),
    para("Les collaborateurs distants (freelances, testeurs QA) accèdent aux ressources internes via un tunnel VPN chiffré. La solution retenue est WireGuard pour sa performance et sa simplicité de gestion :"),
    spacer(60),
    bullet("Protocole : WireGuard (UDP 51820) – chiffrement ChaCha20-Poly1305"),
    bullet("Authentification : MFA obligatoire (TOTP) + certificat client"),
    bullet("Accès conditionnel : Chaque profil freelance n'accède qu'aux ressources nécessaires à sa mission (principe du moindre privilège)"),
    bullet("Capacité : Jusqu'à 100 connexions simultanées"),
    spacer(80),
    h3("3.2.2 Connexion Dédiée vers AWS"),
    para("Pour le pipeline de déploiement continu et les transfers de builds vers AWS, une connexion dédiée AWS Direct Connect est mise en place :"),
    spacer(60),
    bullet("Débit : 1 Gbps (extensible à 10 Gbps)"),
    bullet("Redondance : Connexion de secours via VPN IPsec sur Internet"),
    bullet("SLA : 99,9% de disponibilité garantie"),
    spacer(80),
    h2("3.3 Sécurité Périmétrique"),
    para("Un firewall de nouvelle génération (NGFW) est déployé en haute disponibilité (HA actif/passif) pour protéger le périmètre réseau :"),
    spacer(60),
    bullet("Solution retenue : pfSense CE ou FortiGate 100F en cluster HA"),
    bullet("Fonctionnalités activées : IDS/IPS, Deep Packet Inspection, filtrage URL, protection anti-malware"),
    bullet("DMZ : Zone démilitarisée pour les serveurs exposés (VPN endpoint, serveur de mise à jour)"),
    bullet("Logs : Tous les flux sont enregistrés et envoyés vers le SIEM Wazuh"),
    pageBreak()
  ];
  
  // ─── SECTION 4 : ON-PREMISE ───────────────────────────────────────────────────
  const section4 = [
    h1("4. Infrastructure On-Premise"),
    h2("4.1 Stockage NAS pour les Assets de Développement"),
    para("Le stockage on-premise est au cœur de la productivité des équipes de développement. Il évite les coûts prohibitifs de transfert Cloud pour les assets 3D volumineux (textures 4K, modèles, animations)."),
    spacer(80),
    h3("4.1.1 Architecture NAS"),
    sectionTable(
      ["Paramètre", "Spécification"],
      [
        ["Solution", "QNAP ES2486dc ou Synology RS3621xs+ (NAS Enterprise)"],
        ["Capacité initiale", "480 To brut (extensible)"],
        ["RAID", "RAID 6 (tolère 2 pannes simultanées) + hot spare"],
        ["Protocoles", "SMB 3.0, NFS v4, iSCSI"],
        ["Connectivité", "2x 10GbE par contrôleur en agrégation LACP"],
        ["Sauvegarde", "Réplication quotidienne vers AWS S3 Glacier (archives)"],
        ["Snapshots", "Snapshots automatiques toutes les 4 heures (rétention 30 jours)"]
      ],
      [2800, 6560]
    ),
    spacer(80),
    h3("4.1.2 Organisation des Partages"),
    bullet("//nas/assets-3d/ — Modèles, textures, animations brutes (accès équipe artistique)"),
    bullet("//nas/builds/ — Builds compilés du jeu (lecture seule pour QA, écriture pour CI/CD)"),
    bullet("//nas/archives/ — Versions archivées et backups de projets terminés"),
    bullet("//nas/tools/ — Logiciels, plugins, licences (accès en lecture tous)"),
    spacer(80),
    h2("4.2 Serveurs de Build On-Premise"),
    para("Les serveurs de build compilent le jeu et produisent les artefacts déployables. Ils sont hébergés on-premise pour bénéficier du réseau 10G local et éviter les coûts de transfert Cloud :"),
    spacer(60),
    sectionTable(
      ["Composant", "Spécification"],
      [
        ["Nombre de serveurs", "3 serveurs physiques (répartition de charge)"],
        ["CPU", "Intel Xeon W-3375 32 cœurs / 64 threads"],
        ["RAM", "256 Go DDR4 ECC"],
        ["Stockage local", "2x NVMe 2 To en RAID 1 (OS + workspace)"],
        ["OS", "Ubuntu Server 24.04 LTS"],
        ["Connectivité", "10GbE vers switch core"],
        ["Logiciels", "Jenkins, Docker, Git LFS, Unreal Build Tool / Unity Cloud Build"]
      ],
      [2800, 6560]
    ),
    pageBreak()
  ];
  
  // ─── SECTION 5 : CLOUD AWS ────────────────────────────────────────────────────
  const section5 = [
    h1("5. Infrastructure Cloud AWS"),
    h2("5.1 Architecture Multi-Régions"),
    para("Les serveurs de jeu sont déployés dans trois régions AWS pour minimiser la latence des joueurs à l'échelle mondiale. Chaque région est indépendante et peut fonctionner de manière autonome en cas de défaillance d'une autre région."),
    spacer(80),
    sectionTable(
      ["Région AWS", "Zone géographique", "Joueurs ciblés", "Latence cible"],
      [
        ["eu-west-1 (Irlande)", "Europe de l'Ouest", "Europe, Afrique", "< 30 ms"],
        ["us-east-1 (Virginie)", "Amérique du Nord", "USA, Canada", "< 40 ms"],
        ["ap-southeast-1 (Singapour)", "Asie-Pacifique", "Asie, Océanie", "< 50 ms"]
      ],
      [2400, 2400, 2280, 2280]
    ),
    spacer(80),
    h2("5.2 Amazon GameLift – Serveurs de Jeu"),
    para("Amazon GameLift est le service managé AWS dédié à l'hébergement de serveurs de jeu multijoueur. Il gère automatiquement le provisionnement, le scaling et le monitoring des instances de jeu."),
    spacer(60),
    bullet("Instances : EC2 c5.xlarge (4 vCPU, 8 Go RAM) pour les sessions de jeu standard"),
    bullet("Autoscaling : Target-based scaling sur le taux d'occupation des sessions (seuil : 75%)"),
    bullet("Spot Instances : Utilisation des instances Spot pour réduire les coûts jusqu'à 70% (via FleetIQ)"),
    bullet("FlexMatch : Matchmaking basé sur la latence, le niveau de compétence (ELO) et la langue"),
    bullet("Containerisation : GameLift Containers pour les déploiements via images Docker"),
    spacer(80),
    h2("5.3 Services AWS Complémentaires"),
    sectionTable(
      ["Service AWS", "Usage dans Nexus Studio", "Justification"],
      [
        ["Amazon Cognito", "Authentification des joueurs (OAuth2/JWT)", "Gestion des identités sans développement custom"],
        ["Amazon API Gateway", "API REST pour le backend de jeu", "Scalabilité automatique, sécurité intégrée"],
        ["AWS Lambda", "Logique backend sans serveur (boutique, rewards)", "Coût à l'usage, scaling instantané"],
        ["Amazon S3", "Stockage des patches et mises à jour du jeu", "CDN mondial via CloudFront"],
        ["AWS CloudFront", "Distribution mondiale des assets et patches", "Réseau de 400+ PoPs mondiaux"],
        ["AWS Shield Advanced", "Protection Anti-DDoS managée", "Mitigation automatique < 1 seconde"],
        ["Amazon CloudWatch", "Monitoring et alertes infrastructure", "Intégration native avec tous les services AWS"],
        ["AWS Secrets Manager", "Gestion des secrets et certificats", "Rotation automatique, audit trail"]
      ],
      [2400, 3800, 3160]
    ),
    spacer(80),
    h2("5.4 Infrastructure as Code – Terraform"),
    para("L'intégralité de l'infrastructure AWS est provisionnée via Terraform (Infrastructure as Code). Cette approche garantit la reproductibilité des environnements, facilite le disaster recovery et permet le versioning de l'infrastructure dans Git."),
    spacer(60),
    bullet("Organisation : Modules séparés par service (GameLift, RDS, EKS, réseau)"),
    bullet("Environnements : dev, staging, production — chacun isolé dans un AWS Account distinct"),
    bullet("State : Terraform state stocké dans S3 + DynamoDB pour le verrouillage"),
    bullet("CI/CD Infra : Les modifications Terraform passent par une PR GitHub revue avant apply"),
    pageBreak()
  ];
  
  // ─── SECTION 6 : CONTENEURISATION ────────────────────────────────────────────
  const section6 = [
    h1("6. Conteneurisation et DevOps"),
    h2("6.1 Architecture des Microservices"),
    para("Les services backend du jeu sont architecturés en microservices conteneurisés, déployés sur Amazon EKS (Elastic Kubernetes Service). Cette approche permet le scaling indépendant de chaque composant et facilite les mises à jour sans interruption de service."),
    spacer(80),
    sectionTable(
      ["Microservice", "Rôle", "Technologie", "Scaling"],
      [
        ["Auth Service", "Authentification et gestion des sessions JWT", "Node.js + Cognito", "HPA (charge CPU)"],
        ["Matchmaking", "Formation des parties et lobbies joueurs", "Go + GameLift FlexMatch", "HPA (file d'attente)"],
        ["Leaderboard Service", "Classements en temps réel", "Node.js + Redis", "HPA (requêtes/sec)"],
        ["Shop Service", "Boutique in-game et transactions", "Python + PostgreSQL", "HPA (charge CPU)"],
        ["Telemetry Ingest", "Réception des événements de jeu", "Kafka + Cassandra", "HPA (messages/sec)"],
        ["Notification Service", "Alertes et messages aux joueurs", "Node.js + SNS", "Horizontal fixe"]
      ],
      [2200, 2800, 2360, 1960]
    ),
    spacer(80),
    h2("6.2 Pipeline CI/CD"),
    para("Le pipeline d'intégration et de déploiement continu est entièrement automatisé via GitHub Actions. Chaque modification du code déclenche une séquence de vérifications avant déploiement en production."),
    spacer(60),
    bullet("Étape 1 – Lint & Tests unitaires : Exécution des tests automatisés à chaque push"),
    bullet("Étape 2 – Build Docker : Construction de l'image Docker et push vers Amazon ECR"),
    bullet("Étape 3 – Staging : Déploiement automatique sur l'environnement de staging (EKS staging)"),
    bullet("Étape 4 – Tests d'intégration : Tests E2E automatisés sur l'environnement staging"),
    bullet("Étape 5 – Production : Déploiement manuel (bouton) après validation QA — stratégie Blue/Green"),
    spacer(60),
    infoBox("Stratégie Blue/Green", "Le déploiement Blue/Green maintient deux environnements identiques. Le nouvel environnement (Green) reçoit le trafic progressivement (Canary Release : 5% → 25% → 100%). En cas de problème, le basculement vers l'ancien environnement (Blue) s'effectue en moins de 30 secondes."),
    spacer(80),
    h2("6.3 Registre d'Images Docker"),
    para("Amazon ECR (Elastic Container Registry) héberge toutes les images Docker des microservices. Les règles suivantes s'appliquent :"),
    spacer(60),
    bullet("Scan de sécurité automatique à chaque push (détection de vulnérabilités CVE)"),
    bullet("Politique de rétention : 30 dernières versions conservées, nettoyage automatique des anciennes"),
    bullet("Images immutables : Aucune image ne peut être écrasée (tag unique par build)"),
    bullet("Contrôle d'accès IAM : Chaque microservice dispose de son propre rôle IAM à accès limité"),
    pageBreak()
  ];
  
  // ─── SECTION 7 : BASES DE DONNÉES ────────────────────────────────────────────
  const section7 = [
    h1("7. Architecture des Bases de Données"),
    h2("7.1 Stratégie de Données Hybride SQL / NoSQL"),
    para("L'architecture de données de Nexus Studio adopte une approche polyglotte : les données structurées nécessitant des transactions ACID sont hébergées en SQL, tandis que les données à haute vélocité (télémétrie, sessions) sont gérées en NoSQL."),
    spacer(80),
    h2("7.2 Base de Données SQL – PostgreSQL (Amazon RDS)"),
    h3("7.2.1 Cas d'usage et périmètre"),
    para("PostgreSQL est utilisé pour toutes les données métier nécessitant une cohérence forte et des transactions ACID :"),
    spacer(60),
    bullet("Comptes joueurs : Profils, informations d'inscription, historique de connexion"),
    bullet("Inventaires : Items possédés, équipements, progression des personnages"),
    bullet("Transactions financières : Achats boutique, historique des paiements, remboursements"),
    bullet("Système de sanctions : Bans, avertissements, appels"),
    spacer(60),
    sectionTable(
      ["Paramètre", "Configuration"],
      [
        ["Service", "Amazon RDS for PostgreSQL 16"],
        ["Déploiement", "Multi-AZ (2 zones de disponibilité) – failover automatique < 60s"],
        ["Instance primaire", "db.r6g.2xlarge (8 vCPU, 64 Go RAM)"],
        ["Instance replica", "db.r6g.xlarge (lecture seule, reports, analytics)"],
        ["Stockage", "2 To SSD gp3, autoscaling activé jusqu'à 10 To"],
        ["Sauvegardes", "Backup automatique quotidien, rétention 35 jours"],
        ["Connection pooling", "PgBouncer en mode transaction (max 10 000 connexions)"],
        ["Chiffrement", "AES-256 at-rest, TLS 1.3 in-transit"]
      ],
      [2800, 6560]
    ),
    spacer(80),
    h2("7.3 Base de Données NoSQL – Apache Cassandra"),
    h3("7.3.1 Cas d'usage et périmètre"),
    para("Apache Cassandra (via Amazon Keyspaces) gère les données à haute vélocité d'écriture où la disponibilité prime sur la cohérence stricte :"),
    spacer(60),
    bullet("Télémétrie de jeu : Positions des joueurs, événements de partie, kills/deaths"),
    bullet("Logs techniques : Logs de crash, erreurs client, diagnostics performance"),
    bullet("Statistiques de match : Scores, durées, métriques par partie"),
    bullet("Événements analytiques : Comportements joueurs pour l'équipe game design"),
    spacer(60),
    sectionTable(
      ["Paramètre", "Configuration"],
      [
        ["Service", "Amazon Keyspaces (Apache Cassandra managé)"],
        ["Mode de capacité", "On-demand (scaling automatique)"],
        ["Débit cible", "100 000 écritures/seconde (pic de lancement)"],
        ["Ingestion", "Apache Kafka comme buffer entre les serveurs de jeu et Cassandra"],
        ["Rétention données chaudes", "90 jours en accès direct"],
        ["Archivage", "Exportation mensuelle vers S3 Glacier pour analyse long terme"],
        ["Chiffrement", "AES-256 at-rest, TLS 1.3 in-transit"]
      ],
      [2800, 6560]
    ),
    spacer(80),
    h2("7.4 Cache Distribué – Redis (Amazon ElastiCache)"),
    para("Redis est utilisé comme couche de cache pour réduire la charge sur les bases de données principales et assurer des temps de réponse sub-milliseconde :"),
    spacer(60),
    bullet("Sessions d'authentification : Tokens JWT (TTL : 24h)"),
    bullet("Leaderboards en temps réel : Sorted Sets Redis pour classements mondiaux"),
    bullet("Cache d'inventaires : Données joueurs fréquemment accédées (TTL : 5 minutes)"),
    bullet("Rate limiting : Compteurs pour la protection contre les abus d'API"),
    spacer(60),
    sectionTable(
      ["Paramètre", "Configuration"],
      [
        ["Service", "Amazon ElastiCache for Redis 7.x"],
        ["Topologie", "Cluster mode avec 3 shards + 1 replica par shard"],
        ["Instance", "cache.r7g.large (2 vCPU, 13 Go RAM) par nœud"],
        ["Persistance", "AOF activé (sauvegarde chaque seconde)"],
        ["Chiffrement", "TLS 1.3 in-transit, chiffrement at-rest activé"]
      ],
      [2800, 6560]
    ),
    pageBreak()
  ];
  
  // ─── SECTION 8 : SÉCURITÉ ─────────────────────────────────────────────────────
  const section8 = [
    h1("8. Sécurité et Gouvernance"),
    h2("8.1 Architecture Zero Trust"),
    para("Le modèle Zero Trust repose sur le principe « Ne jamais faire confiance, toujours vérifier ». Aucun utilisateur, appareil ou service n'est considéré comme fiable par défaut, y compris au sein du réseau interne."),
    spacer(80),
    h3("8.1.1 Piliers Zero Trust mis en œuvre"),
    bullet("Identité : Authentification MFA obligatoire pour tous les accès. Single Sign-On (SSO) via Okta/Azure AD."),
    bullet("Appareils : Vérification de conformité des postes (antivirus, patch level) avant tout accès réseau via NAC."),
    bullet("Réseau : Microsegmentation réseau. Accès au code source strictement conditionné par l'identité, jamais par l'IP."),
    bullet("Applications : Chaque API exige un token JWT valide. Pas d'accès anonyme, même depuis le réseau interne."),
    bullet("Données : Classification des données (Public, Interne, Confidentiel, Secret). Chiffrement systématique."),
    bullet("Supervision : Logs de tous les accès. Détection des comportements anormaux via SIEM."),
    spacer(80),
    h3("8.1.2 Protection du Code Source"),
    para("Le code source est l'actif le plus précieux du studio. Les mesures suivantes le protègent :"),
    spacer(60),
    bullet("GitHub Enterprise avec branch protection : Toute modification de branche principale requiert 2 reviewers"),
    bullet("Accès SSH uniquement avec clé Ed25519 (pas de mot de passe)"),
    bullet("Analyse automatique de sécurité : GitHub Advanced Security (CodeQL, Secret Scanning)"),
    bullet("Secrets management : HashiCorp Vault pour la rotation automatique des credentials"),
    bullet("Audit log complet : Chaque accès au dépôt est tracé et conservé 1 an"),
    spacer(80),
    h2("8.2 Protection Anti-DDoS"),
    para("Les attaques DDoS sont particulièrement fréquentes dans le secteur du jeu vidéo. L'architecture de protection est multi-couches :"),
    spacer(60),
    sectionTable(
      ["Couche", "Solution", "Protection assurée"],
      [
        ["Couche 3/4 (réseau)", "AWS Shield Advanced", "Volumétrique jusqu'à 1 Tbps, protection SYN flood, UDP flood"],
        ["Couche 7 (applicatif)", "AWS WAF + règles personnalisées", "Injection SQL, XSS, rate limiting par IP et par joueur"],
        ["Distribution", "AWS CloudFront (400+ PoPs)", "Absorption du trafic à la périphérie, masquage des IP des serveurs"],
        ["DNS", "AWS Route 53 + Anycast", "Protection DNS flood, résolution haute disponibilité"],
        ["Réponse aux incidents", "AWS Shield Response Team (SRT)", "Support 24/7 en cas d'attaque DDoS majeure"]
      ],
      [2200, 2800, 4360]
    ),
    spacer(80),
    h2("8.3 SIEM – Supervision de Sécurité"),
    para("Le SIEM (Security Information and Event Management) centralise tous les logs de l'infrastructure et détecte les menaces en temps réel. La solution retenue est Wazuh (open-source) en complément de Amazon CloudWatch :"),
    spacer(60),
    bullet("Sources de logs : Firewall, serveurs de jeu, bases de données, accès VPN, pipeline CI/CD, postes développeurs"),
    bullet("Alertes configurées : Tentatives de connexion suspectes, exports de données inhabituels, détection de triche, anomalies API"),
    bullet("Tableaux de bord : Grafana pour la visualisation temps réel, rapports hebdomadaires de sécurité"),
    bullet("Rétention des logs : 12 mois en accès chaud, 5 ans en archivage S3 Glacier"),
    bullet("Réponse aux incidents : Playbooks automatisés pour les incidents courants (blocage IP automatique, isolation de pods)"),
    spacer(80),
    h2("8.4 Conformité RGPD"),
    para("Le traitement des données personnelles des joueurs européens est soumis au Règlement Général sur la Protection des Données (RGPD). Les mesures suivantes assurent la conformité :"),
    spacer(60),
    bullet("Minimisation des données : Seules les données nécessaires au fonctionnement du jeu sont collectées"),
    bullet("Pseudonymisation : Les données de télémétrie sont pseudonymisées dès l'ingestion"),
    bullet("Droit à l'oubli : Procédure documentée permettant la suppression complète d'un compte dans les 30 jours"),
    bullet("Portabilité : Export JSON des données joueurs sur demande"),
    bullet("DPO : Désignation d'un Délégué à la Protection des Données"),
    bullet("Registre de traitement : Tenu à jour et disponible pour les autorités de contrôle (CNIL)"),
    pageBreak()
  ];
  
  // ─── SECTION 9 : PCA/PRA ──────────────────────────────────────────────────────
  const section9 = [
    h1("9. Plan de Continuité et de Reprise d'Activité (PCA/PRA)"),
    h2("9.1 Objectifs de Reprise"),
    para("Les objectifs suivants ont été définis en fonction de l'impact business de chaque composant. Ils constituent les engagements de l'infrastructure envers le studio et les joueurs :"),
    spacer(80),
    sectionTable(
      ["Composant", "RTO (temps de reprise)", "RPO (perte de données max)", "Priorité"],
      [
        ["Base de données joueurs (PostgreSQL)", "< 15 minutes", "< 5 minutes", "Critique"],
        ["Serveurs de jeu (GameLift)", "< 5 minutes", "N/A (stateless)", "Critique"],
        ["Service d'authentification", "< 10 minutes", "< 1 minute", "Critique"],
        ["API boutique / transactions", "< 20 minutes", "< 1 minute", "Haute"],
        ["Leaderboards (Redis)", "< 30 minutes", "< 5 minutes", "Haute"],
        ["Télémétrie (Cassandra)", "< 2 heures", "< 30 minutes", "Moyenne"],
        ["NAS on-premise (assets)", "< 4 heures", "< 4 heures (snapshots)", "Basse"]
      ],
      [2800, 2160, 2200, 2200]
    ),
    spacer(80),
    h2("9.2 Stratégie de Sauvegarde"),
    bullet("PostgreSQL (RDS) : Sauvegardes automatiques quotidiennes par AWS + Point-in-Time Recovery (PITR) sur 35 jours. Réplication synchrone Multi-AZ."),
    bullet("Redis (ElastiCache) : AOF (Append Only File) actif + snapshot quotidien. Réplication synchrone vers un nœud replica."),
    bullet("NAS on-premise : Snapshots toutes les 4 heures + réplication quotidienne vers S3 Glacier."),
    bullet("Code source (GitHub) : Dépôt miroir automatique hébergé sur un second fournisseur (GitLab Self-Hosted) mis à jour toutes les heures."),
    bullet("Configuration Terraform : Versionnée dans Git + state backupé dans S3 avec versioning activé."),
    spacer(80),
    h2("9.3 Scénarios de Reprise"),
    h3("9.3.1 Scénario critique : Panne DB la nuit du lancement"),
    para("Ce scénario, identifié comme le plus critique, correspond à une défaillance de la base de données PostgreSQL lors du pic de trafic du lancement. La procédure de reprise est la suivante :"),
    spacer(60),
    bullet("T+0 : Détection automatique par CloudWatch. Alerte PagerDuty → astreinte (< 2 min)"),
    bullet("T+2 min : RDS Multi-AZ déclenche le failover automatique vers l'instance standby"),
    bullet("T+5 min : Vérification de l'intégrité des données. Validation que le dernier snapshot < 5 min"),
    bullet("T+10 min : Tests fonctionnels automatisés (connexion, boutique, inventaire)"),
    bullet("T+15 min : Retour au service nominal. Communication joueurs via Discord/Twitter"),
    spacer(60),
    infoBox("Engagement PRA", "L'objectif est de garantir une perte de progression joueur nulle lors du lancement. Toute transaction validée est persistée avant confirmation au client. Le mode de jeu offline-partiel est activé automatiquement si le backend est indisponible plus de 30 secondes."),
    spacer(80),
    h3("9.3.2 Scénario : Attaque DDoS majeure au lancement"),
    bullet("T+0 : Détection par AWS Shield Advanced. Mitigation automatique activée"),
    bullet("T+10s : AWS WAF renforce automatiquement les règles de filtrage"),
    bullet("T+1 min : Notification équipe sécurité + activation du SRT (Shield Response Team) si besoin"),
    bullet("T+5 min : Analyse du trafic, ajustement des règles WAF, blocage des plages IP sources"),
    bullet("T+15 min : Retour à la normale ou basculement vers un mode de protection renforcé"),
    pageBreak()
  ];
  
  // ─── SECTION 10 : GESTION DE PROJET ──────────────────────────────────────────
  const section10 = [
    h1("10. Gestion de Projet et Méthodologie"),
    h2("10.1 Méthode Scrum"),
    para("Le projet Nexus Studio est géré selon la méthodologie Scrum, très répandue dans l'industrie du jeu vidéo. Les sprints sont de 2 semaines."),
    spacer(80),
    sectionTable(
      ["Cérémonie Scrum", "Fréquence", "Durée", "Participants"],
      [
        ["Sprint Planning", "Début de sprint", "2 heures", "Toute l'équipe tech"],
        ["Daily Standup", "Quotidien", "15 minutes", "Équipe infra"],
        ["Sprint Review", "Fin de sprint", "1 heure", "Équipe + stakeholders"],
        ["Sprint Retrospective", "Fin de sprint", "1 heure", "Équipe infra"],
        ["Backlog Refinement", "Mi-sprint", "1 heure", "Tech lead + équipe"]
      ],
      [2600, 2000, 1760, 3000]
    ),
    spacer(80),
    h2("10.2 Outils et Documentation"),
    bullet("Gestion de code : GitHub Enterprise (dépôts, pull requests, code review)"),
    bullet("Gestion de projet : GitHub Projects (Kanban board, backlog, sprints)"),
    bullet("Documentation technique : Confluence (DAT, runbooks, post-mortems)"),
    bullet("Communication : Slack (intégration GitHub, alertes monitoring, CI/CD)"),
    bullet("Infrastructure as Code : Terraform + Git (versionning de l'infrastructure)"),
    bullet("Diagrammes : Draw.io (schémas réseau, architecture, flux de données)"),
    spacer(80),
    h2("10.3 Roadmap sur 6 Mois"),
    sectionTable(
      ["Phase", "Période", "Objectifs clés", "Livrable"],
      [
        ["Phase 1 – Cadrage", "S1–S2", "DAT, choix Cloud, backlog Scrum", "DAT v1.0"],
        ["Phase 2 – LAN/On-Prem", "S3–S5", "LAN 10G, NAS, VPN, Firewall", "Infra locale opérationnelle"],
        ["Phase 3 – Cloud AWS", "S6–S10", "GameLift, CI/CD, microservices, DDoS", "Environnement staging actif"],
        ["Phase 4 – Bases de données", "S8–S13", "PostgreSQL, Cassandra, Redis, RGPD", "Stack data complète"],
        ["Phase 5 – Sécurité/PRA", "S12–S20", "SIEM, Vault, PRA testé, monitoring", "Infrastructure sécurisée"],
        ["Phase 6 – Tests & Launch", "S21–S24", "Load test 500k joueurs, pentest, War Room", "Go Live 🚀"]
      ],
      [1600, 1200, 3400, 3160]
    ),
    pageBreak()
  ];
  
  // ─── SECTION 11 : ANNEXES ─────────────────────────────────────────────────────
  const section11 = [
    h1("11. Annexes"),
    h2("Annexe A – Glossaire Technique"),
    sectionTable(
      ["Terme", "Définition"],
      [
        ["GaaS", "Games as a Service – modèle de distribution de jeux en ligne avec mises à jour continues"],
        ["RTO", "Recovery Time Objective – durée maximale acceptable d'interruption de service"],
        ["RPO", "Recovery Point Objective – perte maximale acceptable de données"],
        ["VLAN", "Virtual Local Area Network – réseau local virtuel permettant la segmentation logique"],
        ["VPN", "Virtual Private Network – tunnel chiffré sur un réseau public"],
        ["SIEM", "Security Information and Event Management – centralisation et analyse des logs de sécurité"],
        ["Zero Trust", "Modèle de sécurité basé sur la vérification systématique de toute entité"],
        ["HPA", "Horizontal Pod Autoscaler – mécanisme Kubernetes de scaling automatique"],
        ["ACID", "Atomicité, Cohérence, Isolation, Durabilité – propriétés des transactions de BDD"],
        ["PITR", "Point-in-Time Recovery – restauration d'une base à un instant précis dans le passé"],
        ["IaC", "Infrastructure as Code – gestion de l'infrastructure via du code versionné"],
        ["CDN", "Content Delivery Network – réseau de distribution de contenu à l'échelle mondiale"],
        ["DDoS", "Distributed Denial of Service – attaque visant à rendre un service indisponible"],
        ["RGPD", "Règlement Général sur la Protection des Données – législation européenne sur la vie privée"]
      ],
      [2400, 6960]
    ),
    spacer(120),
    h2("Annexe B – Matrice des Responsabilités (RACI)"),
    sectionTable(
      ["Domaine", "Tech Lead", "DevOps", "Admin Sys", "Sécurité"],
      [
        ["Architecture réseau LAN", "A", "C", "R", "C"],
        ["Déploiement AWS", "A", "R", "C", "C"],
        ["Bases de données", "A", "C", "R", "C"],
        ["Pipeline CI/CD", "A", "R", "I", "C"],
        ["Sécurité Zero Trust", "A", "C", "C", "R"],
        ["PCA/PRA", "A", "R", "R", "C"],
        ["Documentation DAT", "R/A", "C", "C", "C"]
      ],
      [2800, 1640, 1640, 1640, 1640]
    ),
    spacer(80),
    para("R = Responsible (exécute) | A = Accountable (valide) | C = Consulted (consulté) | I = Informed (informé)", { italics: true, color: MID_GRAY })
  ];
  
  // ─── DOCUMENT ASSEMBLY ────────────────────────────────────────────────────────
  const doc = new Document({
    styles: {
      default: {
        document: { run: { font: "Arial", size: 22, color: DARK_TEXT } }
      },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 36, bold: true, font: "Arial", color: DARK_BLUE },
          paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 28, bold: true, font: "Arial", color: MID_BLUE },
          paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 24, bold: true, font: "Arial", color: DARK_BLUE },
          paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 2 } }
      ]
    },
    numbering: {
      config: [
        { reference: "bullets",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } }, run: { color: MID_BLUE } } }] },
        { reference: "subbullets",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1200, hanging: 360 } } } }] }
      ]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1260, bottom: 1440, left: 1260 }
        }
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "NEXUS STUDIO – Document d'Architecture Technique (DAT v1.0)", font: "Arial", size: 18, color: MID_GRAY }),
                new TextRun({ children: ["\t", new PageNumber()], font: "Arial", size: 18, color: MID_BLUE })
              ],
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LIGHT_BLUE, space: 1 } },
              tabStops: [{ type: "right", position: 9026 }],
              spacing: { after: 120 }
            })
          ]
        })
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              children: [new TextRun({ text: "CONFIDENTIEL – Usage interne Nexus Studio uniquement", font: "Arial", size: 16, color: MID_GRAY, italics: true })],
              border: { top: { style: BorderStyle.SINGLE, size: 4, color: LIGHT_BLUE, space: 1 } },
              alignment: AlignmentType.CENTER
            })
          ]
        })
      },
      children: [
        ...coverPage,
        // Table of Contents placeholder
        h1("Table des Matières"),
        new TableOfContents("Table des Matières", { hyperlink: true, headingStyleRange: "1-3" }),
        pageBreak(),
        ...section1,
        ...section2,
        ...section3,
        ...section4,
        ...section5,
        ...section6,
        ...section7,
        ...section8,
        ...section9,
        ...section10,
        ...section11
      ]
    }]
  });
  
  Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync('/home/claude/DAT_Nexus_Studio_v1.0.docx', buffer);
    console.log('DAT generated successfully');
  }).catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });