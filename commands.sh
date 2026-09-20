# 1. Asegúrate de estar logueado (si no lo hiciste antes)
docker login

# 2. Construir la imagen con tu usuario de Docker Hub
docker build -t ntaticat/conejito-commerce-backend:latest .

# 3. Subirla a Docker Hub
docker push ntaticat/conejito-commerce-backend:latest