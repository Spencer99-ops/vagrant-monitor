# VagrantMonitor - Tableau de Bord de Monitoring Système

Application web interactive de supervision système (monitoring) hébergée sur une machine virtuelle Linux provisionnée via Vagrant, avec chaîne CI/CD Jenkins, conteneurisation Kubernetes, et observabilité Prometheus/Grafana.

## 📋 Table des matières

- [Prérequis](#prérequis)
- [Architecture du projet](#architecture-du-projet)
- [Démarrage rapide avec Vagrant](#démarrage-rapide-avec-vagrant)
- [Déploiement Docker](#déploiement-docker)
- [Déploiement Kubernetes](#déploiement-kubernetes)
- [Configuration Jenkins CI/CD](#configuration-jenkins-cicd)
- [Configuration Prometheus](#configuration-prometheus)
- [Configuration Grafana](#configuration-grafana)
- [Fonctionnalités](#fonctionnalités)
- [Structure du projet](#structure-du-projet)

## 🚀 Prérequis

### Pour Vagrant
- VirtualBox 6.1+
- Vagrant 2.2+
- 4GB RAM minimum
- 20GB espace disque

### Pour Docker
- Docker 20.10+
- Docker Compose (optionnel)

### Pour Kubernetes
- kubectl 1.20+
- Cluster Kubernetes fonctionnel (minikube, kind, ou cluster cloud)

### Pour Jenkins
- Jenkins 2.300+
- Accès à un registre Docker
- kubeconfig configuré

### Pour Prometheus & Grafana
- Prometheus 2.30+
- Grafana 8.0+

## 🏗️ Architecture du projet

```
tableau_de_bord_monitoring/
├── Vagrantfile                 # Configuration VM Vagrant
├── Dockerfile                  # Image Docker de l'application
├── Jenkinsfile                 # Pipeline CI/CD Jenkins
├── nginx.conf                  # Configuration Nginx
├── html/                       # Application web statique
│   ├── index.html             # Structure HTML5
│   ├── styles.css             # Styles CSS3 (Dark Mode)
│   └── script.js              # JavaScript Vanilla ES6
├── k8s/                        # Manifests Kubernetes
│   ├── deployment.yaml        # Deployment
│   ├── service.yaml           # Service LoadBalancer
│   └── configmap.yaml         # ConfigMap Prometheus
├── prometheus/                 # Configuration Prometheus
│   ├── prometheus.yml         # Scrape config
│   └── alerts.yml             # Règles d'alertes
├── grafana/                    # Configuration Grafana
│   └── dashboard.json          # Dashboard préconfiguré
└── README.md                   # Documentation
```

## 🖥️ Démarrage rapide avec Vagrant

### 1. Cloner le projet

```bash
git clone <repository-url>
cd tableau_de_bord_monitoring
```

### 2. Démarrer la VM

```bash
vagrant up
```

Cette commande va:
- Télécharger la box Ubuntu 22.04
- Installer Nginx, Docker, kubectl
- Configurer la synchronisation des fichiers
- Démarrer les services

### 3. Accéder à l'application

Ouvrez votre navigateur sur: `http://localhost:8080`

### 4. Commandes Vagrant utiles

```bash
vagrant status        # État de la VM
vagrant ssh           # Se connecter à la VM
vagrant halt          # Arrêter la VM
vagrant reload        # Redémarrer la VM
vagrant destroy       # Détruire la VM
```

## 🐳 Déploiement Docker

### 1. Construire l'image

```bash
docker build -t vagrant-monitor:latest .
```

### 2. Lancer le conteneur

```bash
docker run -d -p 8080:80 --name vagrant-monitor vagrant-monitor:latest
```

### 3. Vérifier le conteneur

```bash
docker ps
curl http://localhost:8080
```

### 4. Arrêter le conteneur

```bash
docker stop vagrant-monitor
docker rm vagrant-monitor
```

## ☸️ Déploiement Kubernetes

### 1. Préparer l'image Docker

```bash
# Construire et taguer l'image
docker build -t vagrant-monitor:latest .

# Si vous utilisez minikube, charger l'image
minikube image load vagrant-monitor:latest

# Sinon, push vers un registre
docker tag vagrant-monitor:latest <registry>/vagrant-monitor:latest
docker push <registry>/vagrant-monitor:latest
```

### 2. Déployer sur Kubernetes

```bash
# Déployer l'application
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/configmap.yaml

# Vérifier le déploiement
kubectl get pods -l app=vagrant-monitor
kubectl get services vagrant-monitor-service
```

### 3. Accéder à l'application

```bash
# Avec minikube
minikube service vagrant-monitor-service

# Avec LoadBalancer externe
kubectl get svc vagrant-monitor-service
# Utilisez l'EXTERNAL-IP affiché
```

### 4. Supprimer le déploiement

```bash
kubectl delete -f k8s/
```

## 🔧 Configuration Jenkins CI/CD

### 1. Installer les plugins Jenkins requis

- Docker Pipeline
- Kubernetes CLI
- GitHub Branch Source

### 2. Configurer les credentials

- `kubeconfig`: Fichier de configuration Kubernetes
- `docker-registry`: Credentials pour le registre Docker

### 3. Créer le pipeline

1. Créer un nouveau job Pipeline dans Jenkins
2. Configurer le SCM pour pointer vers votre repository GitHub
3. Spécifier le chemin du Jenkinsfile: `Jenkinsfile`
4. Activer les webhooks GitHub pour le déclenchement automatique

### 4. Le pipeline exécute:

1. **Checkout**: Récupération du code
2. **Build**: Construction de l'image Docker
3. **Test**: Tests du conteneur
4. **Push**: Push vers le registre Docker
5. **Deploy**: Déploiement sur Kubernetes
6. **Verify**: Vérification du déploiement

### 5. Trigger automatique

Chaque push sur GitHub déclenche automatiquement le pipeline via les webhooks.

## 📊 Configuration Prometheus

### 1. Déployer Prometheus

```bash
# Créer le namespace
kubectl create namespace monitoring

# Déployer Prometheus (Helm ou manifests)
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm install prometheus prometheus-community/kube-prometheus-stack -n monitoring
```

### 2. Charger la configuration

```bash
# Créer ConfigMap Prometheus
kubectl create configmap prometheus-config \
  --from-file=prometheus/prometheus.yml \
  --from-file=prometheus/alerts.yml \
  -n monitoring

# Configurer Prometheus pour utiliser le ConfigMap
kubectl edit configmap prometheus-kube-prometheus-prometheus -n monitoring
```

### 3. Accéder à Prometheus

```bash
kubectl port-forward svc/prometheus-kube-prometheus-prometheus 9090:9090 -n monitoring
```

Accédez à: `http://localhost:9090`

### 4. Vérifier les targets

Dans Prometheus UI:
- Menu: Status → Targets
- Vérifiez que `vagrant-monitor` est "UP"

## 📈 Configuration Grafana

### 1. Déployer Grafana

```bash
# Déjà inclus avec kube-prometheus-stack
# Sinon, déployer séparément
helm install grafana prometheus-community/kube-prometheus-stack -n monitoring
```

### 2. Accéder à Grafana

```bash
kubectl port-forward svc/prometheus-grafana 3000:80 -n monitoring
```

Accédez à: `http://localhost:3000`
- Login: `admin`
- Password: `prom-operator` (obtenu via: `kubectl get secret -n monitoring prometheus-grafana -o jsonpath="{.data.admin-password}" | base64 --decode`)

### 3. Ajouter datasource Prometheus

1. Configuration → Data Sources → Add data source
2. Sélectionner "Prometheus"
3. URL: `http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090`
4. Cliquer sur "Save & Test"

### 4. Importer le dashboard

1. Dashboards → Import
2. Upload JSON file: `grafana/dashboard.json`
3. Sélectionner datasource Prometheus
4. Cliquer sur "Import"

## ✨ Fonctionnalités

### Dashboard Web
- **En-tête serveur**: Nom d'hôte, IP, OS, statut global, uptime
- **Jauges ressources**: CPU, RAM, Disque avec seuils colorés (Vert < 60%, Orange 60-85%, Rouge > 85%)
- **Services système**: nginx, ssh, docker, ufw avec bouton de redémarrage
- **Panneau de contrôle**: Simulation de pic de charge, pause/reprise
- **Console de logs**: Logs en temps réel avec horodatage (max 15 lignes)

### CI/CD Jenkins
- Build automatique sur push GitHub
- Tests automatiques des conteneurs
- Déploiement automatique sur Kubernetes
- Notifications par email

### Observabilité
- **Prometheus**: Collecte des métriques, alertes configurées
- **Grafana**: Dashboard préconfiguré avec visualisations

## 📁 Structure du projet

```
html/
├── index.html          # Structure sémantique HTML5
├── styles.css          # CSS3 responsive avec dark theme
└── script.js           # JavaScript ES6 pour simulation temps réel

k8s/
├── deployment.yaml    # Deployment Kubernetes (3 replicas)
├── service.yaml        # Service LoadBalancer
└── configmap.yaml      # ConfigMap pour Prometheus

prometheus/
├── prometheus.yml      # Configuration scrape
└── alerts.yml          # Règles d'alertes (CPU, RAM, Disque, Services)

grafana/
└── dashboard.json      # Dashboard préconfiguré
```

## 🔍 Critères de validation

| Critère | Description | Statut |
|---------|-------------|--------|
| Vagrantfile | Configuration valide démarrant la VM sans erreur | ✅ |
| Serveur Web | Nginx installé, démarré et configuré | ✅ |
| Accès Réseau | Application accessible sur http://localhost:8080 | ✅ |
| Interactivité JS | Jauges, uptime, logs, bouton pic de charge fonctionnels | ✅ |
| Docker | Image construite et conteneur fonctionnel | ✅ |
| Kubernetes | Déploiement sur cluster avec 3 replicas | ✅ |
| Jenkins | Pipeline CI/CD fonctionnel avec GitHub webhook | ✅ |
| Prometheus | Configuration scrape et alertes | ✅ |
| Grafana | Dashboard importé et connecté à Prometheus | ✅ |

## 🎯 Prochaines améliorations

- [ ] Intégration d'Alertmanager pour notifications
- [ ] Ajout de Node Exporter pour métriques système réelles
- [ ] Authentification sur le dashboard
- [ ] Multi-cluster monitoring
- [ ] Tests automatisés avec Cypress ou Selenium
- [ ] Documentation Swagger pour API (si ajoutée)

## 📝 License

Ce projet est fourni à des fins éducatives et d'évaluation technique.

## 👥 Auteurs

Projet réalisé pour évaluation technique DevOps/SysAdmin.

---

**Date de livraison**: Avant 21h00
**Version**: 1.0.0
