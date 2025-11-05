# Docker Kurulum ve Kullanım Kılavuzu

## Çetin Harcamalar - Docker ile Çalıştırma

Bu proje Docker ve Docker Compose kullanılarak kolayca ayaklandırılabilir.

## Gereksinimler

- Docker (v20.10 veya üzeri)
- Docker Compose (v2.0 veya üzeri)

## Kurulum ve Çalıştırma

### 1. Projeyi Ayaklandırma

Projeyi 5575 portunda ayaklandırmak için:

\`\`\`bash
docker-compose up -d
\`\`\`

Bu komut:
- Docker image'ını build eder
- Container'ı arka planda (detached mode) çalıştırır
- Uygulamayı http://localhost:5575 adresinde erişilebilir hale getirir

### 2. Logları Görüntüleme

Container loglarını görmek için:

\`\`\`bash
docker-compose logs -f cetinharcamalar
\`\`\`

### 3. Container'ı Durdurma

\`\`\`bash
docker-compose down
\`\`\`

### 4. Container'ı Yeniden Başlatma

\`\`\`bash
docker-compose restart
\`\`\`

### 5. Image'ı Yeniden Build Etme

Kod değişikliklerinden sonra image'ı yeniden build etmek için:

\`\`\`bash
docker-compose up -d --build
\`\`\`

## Environment Variables

Backend API URL'ini ayarlamak için `.env` dosyası oluşturun:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8080
\`\`\`

## Backend Entegrasyonu (İleride)

Java Spring Boot backend'i eklendiğinde, docker-compose.yml dosyasına backend servisi eklenebilir:

\`\`\`yaml
services:
  backend:
    image: cetinharcamalar-backend:latest
    container_name: cetinharcamalar-backend
    ports:
      - "8080:8080"
    networks:
      - cetinharcamalar-network
\`\`\`

## Sorun Giderme

### Port zaten kullanımda hatası

Eğer 5575 portu başka bir uygulama tarafından kullanılıyorsa, docker-compose.yml dosyasında port numarasını değiştirebilirsiniz:

\`\`\`yaml
ports:
  - "YENI_PORT:3000"
\`\`\`

### Container başlamıyor

Logları kontrol edin:

\`\`\`bash
docker-compose logs cetinharcamalar
\`\`\`

### Image'ı tamamen silip yeniden oluşturma

\`\`\`bash
docker-compose down
docker rmi cetinharcamalar-cetinharcamalar
docker-compose up -d --build
\`\`\`

## Production Deployment

Production ortamında çalıştırmak için:

1. Environment variables'ı ayarlayın
2. SSL/TLS sertifikası ekleyin (nginx reverse proxy ile)
3. Docker Compose'u production mode'da çalıştırın

\`\`\`bash
docker-compose -f docker-compose.yml up -d
\`\`\`

## Notlar

- Uygulama production mode'da çalışır
- Tüm veriler localStorage'da saklanır (tarayıcı bazlı)
- Backend entegrasyonu için BACKEND_API_DOCUMENTATION.md dosyasına bakın
