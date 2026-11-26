pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'vagrant-monitor'
        DOCKER_TAG = "${env.BUILD_NUMBER}"
        REGISTRY = 'localhost:5000'
        KUBECONFIG = credentials('kubeconfig')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Code checkout completed'
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    docker.build("${DOCKER_IMAGE}:${DOCKER_TAG}")
                    echo "Docker image built: ${DOCKER_IMAGE}:${DOCKER_TAG}"
                }
            }
        }

        stage('Test Docker Image') {
            steps {
                script {
                    echo 'Running container tests...'
                    sh '''
                        docker run -d --name test-container -p 8081:80 ${DOCKER_IMAGE}:${DOCKER_TAG}
                        sleep 5
                        curl -f http://localhost:8081/ || exit 1
                        docker stop test-container
                        docker rm test-container
                    '''
                    echo 'Container tests passed'
                }
            }
        }

        stage('Push to Registry') {
            steps {
                script {
                    docker.tag("${DOCKER_IMAGE}:${DOCKER_TAG}", "${REGISTRY}/${DOCKER_IMAGE}:${DOCKER_TAG}")
                    docker.tag("${DOCKER_IMAGE}:${DOCKER_TAG}", "${REGISTRY}/${DOCKER_IMAGE}:latest")
                    docker.withRegistry("http://${REGISTRY}") {
                        docker.image("${REGISTRY}/${DOCKER_IMAGE}:${DOCKER_TAG}").push()
                        docker.image("${REGISTRY}/${DOCKER_IMAGE}:latest").push()
                    }
                    echo "Image pushed to registry: ${REGISTRY}/${DOCKER_IMAGE}:${DOCKER_TAG}"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                script {
                    sh '''
                        kubectl config use-context default
                        kubectl set image deployment/vagrant-monitor vagrant-monitor=${REGISTRY}/${DOCKER_IMAGE}:${DOCKER_TAG}
                        kubectl rollout status deployment/vagrant-monitor --timeout=5m
                    '''
                    echo 'Application deployed to Kubernetes'
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                script {
                    sh '''
                        kubectl get pods -l app=vagrant-monitor
                        kubectl get services vagrant-monitor-service
                    '''
                    echo 'Deployment verification completed'
                }
            }
        }
    }

    post {
        success {
            echo 'Pipeline executed successfully!'
            emailext (
                subject: "Jenkins Build ${env.BUILD_NUMBER} - Success",
                body: "The VagrantMonitor build ${env.BUILD_NUMBER} completed successfully.",
                to: "${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
        failure {
            echo 'Pipeline failed!'
            emailext (
                subject: "Jenkins Build ${env.BUILD_NUMBER} - Failed",
                body: "The VagrantMonitor build ${env.BUILD_NUMBER} failed. Please check the logs.",
                to: "${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
        always {
            cleanWs()
        }
    }
}
