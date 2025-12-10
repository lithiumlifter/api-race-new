#!/bin/bash

# Script untuk build, test, dan push Docker image

# Ganti dengan username DockerHub Anda
DOCKER_USERNAME="your-dockerhub-username"
IMAGE_NAME="race-api"
TAG="latest"

echo "==================================="
echo "Docker Build & Deploy Helper"
echo "==================================="

case "$1" in
  build)
    echo "🔨 Building Docker image..."
    docker build -t ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG} .
    echo "✅ Build selesai: ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}"
    ;;
    
  run)
    echo "🚀 Running container di local (port 8080)..."
    docker run -d \
      --name race-api-test \
      --env-file .env.docker \
      -p 8080:8080 \
      ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}
    echo "✅ Container running di http://localhost:8080"
    echo "📝 Cek logs: docker logs -f race-api-test"
    ;;
    
  logs)
    echo "📋 Menampilkan logs..."
    docker logs -f race-api-test
    ;;
    
  stop)
    echo "🛑 Stopping & removing container..."
    docker stop race-api-test 2>/dev/null
    docker rm race-api-test 2>/dev/null
    echo "✅ Container dihentikan"
    ;;
    
  push)
    echo "📤 Pushing image ke DockerHub..."
    docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}
    echo "✅ Push selesai: ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}"
    ;;
    
  all)
    echo "🔄 Build, Run, dan Test..."
    $0 build
    $0 stop
    $0 run
    echo ""
    echo "✅ Selesai! Test di browser: http://localhost:8080"
    ;;
    
  *)
    echo "Usage: $0 {build|run|logs|stop|push|all}"
    echo ""
    echo "Commands:"
    echo "  build  - Build Docker image"
    echo "  run    - Run container di local (port 8080)"
    echo "  logs   - Lihat logs container"
    echo "  stop   - Stop & remove container"
    echo "  push   - Push image ke DockerHub"
    echo "  all    - Build + Run sekaligus"
    exit 1
    ;;
esac
