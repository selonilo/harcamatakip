# Backend API Dokümantasyonu

Bu dokümantasyon, Çetin Harcamalar uygulaması için Java Spring Boot backend'inin nasıl oluşturulacağını açıklar.

## Genel Bilgiler

- **Base URL**: `http://localhost:8080/api`
- **Authentication**: Bearer Token (JWT önerilir)
- **Content-Type**: `application/json`
- **Date Format**: ISO 8601 (örn: `2024-01-15T10:30:00Z`)

## Veritabanı Şeması

### Expenses Tablosu
\`\`\`sql
CREATE TABLE expenses (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    date TIMESTAMP NOT NULL,
    receipt_image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
\`\`\`

### Balance Tablosu
\`\`\`sql
CREATE TABLE balance (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE,
    total DECIMAL(10, 2) NOT NULL DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
\`\`\`

## API Endpoints

### 1. Harcama İşlemleri

#### GET /api/expenses
Tüm harcamaları getirir.

**Query Parameters:**
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format
- `category` (optional): String
- `paymentMethod` (optional): String

**Response:**
\`\`\`json
[
  {
    "id": "uuid",
    "amount": 150.50,
    "category": "Kahve",
    "description": "Starbucks",
    "date": "2024-01-15T10:30:00Z",
    "receiptImage": "base64_or_url",
    "createdAt": "2024-01-15T10:30:00Z",
    "paymentMethod": "Garanti"
  }
]
\`\`\`

#### POST /api/expenses
Yeni harcama ekler.

**Request Body:**
\`\`\`json
{
  "amount": 150.50,
  "category": "Kahve",
  "description": "Starbucks",
  "date": "2024-01-15T10:30:00Z",
  "receiptImage": "base64_or_url",
  "paymentMethod": "Garanti"
}
\`\`\`

**Response:** 201 Created + ExpenseDTO

#### PUT /api/expenses/{id}
Harcama günceller.

**Request Body:** Partial ExpenseRequestDTO

**Response:** 200 OK + ExpenseDTO

#### DELETE /api/expenses/{id}
Harcama siler.

**Response:** 204 No Content

---

### 2. Bakiye İşlemleri

#### GET /api/balance
Kullanıcının bakiyesini getirir.

**Response:**
\`\`\`json
{
  "total": 5000.00,
  "lastUpdated": "2024-01-15T10:30:00Z"
}
\`\`\`

#### PUT /api/balance
Bakiye günceller.

**Request Body:**
\`\`\`json
{
  "total": 5000.00
}
\`\`\`

**Response:** 200 OK + BalanceDTO

---

### 3. İstatistik İşlemleri

#### GET /api/statistics/categories
Kategori bazlı istatistikler.

**Query Parameters:**
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format

**Response:**
\`\`\`json
[
  {
    "category": "Kahve",
    "total": 430.00,
    "count": 15,
    "percentage": 25.5
  }
]
\`\`\`

#### GET /api/statistics/payment-methods
Ödeme yöntemi bazlı istatistikler.

**Query Parameters:**
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format

**Response:**
\`\`\`json
[
  {
    "method": "Garanti",
    "total": 1250.00,
    "count": 25,
    "percentage": 45.5
  }
]
\`\`\`

#### GET /api/statistics/total
Toplam harcama.

**Query Parameters:**
- `startDate` (optional): ISO 8601 format
- `endDate` (optional): ISO 8601 format

**Response:**
\`\`\`json
{
  "total": 2750.00
}
\`\`\`

#### GET /api/expenses/monthly
Aylık harcamalar.

**Query Parameters:**
- `year`: Integer (örn: 2024)
- `month`: Integer (1-12)

**Response:** List<ExpenseDTO>

---

## Java Model Örnekleri

### ExpenseDTO.java
\`\`\`java
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ExpenseDTO {
    private String id;
    private Double amount;
    private String category;
    private String description;
    private LocalDateTime date;
    private String receiptImage;
    private LocalDateTime createdAt;
    private String paymentMethod;
}
\`\`\`

### ExpenseRequestDTO.java
\`\`\`java
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ExpenseRequestDTO {
    @NotNull(message = "Tutar boş olamaz")
    @Positive(message = "Tutar pozitif olmalıdır")
    private Double amount;
    
    @NotNull(message = "Kategori boş olamaz")
    private String category;
    
    private String description;
    
    @NotNull(message = "Tarih boş olamaz")
    private LocalDateTime date;
    
    private String receiptImage;
    private String paymentMethod;
}
\`\`\`

### BalanceDTO.java
\`\`\`java
@Data
@AllArgsConstructor
@NoArgsConstructor
public class BalanceDTO {
    private Double total;
    private LocalDateTime lastUpdated;
}
\`\`\`

### CategoryStatsDTO.java
\`\`\`java
@Data
@AllArgsConstructor
@NoArgsConstructor
public class CategoryStatsDTO {
    private String category;
    private Double total;
    private Integer count;
    private Double percentage;
}
\`\`\`

### PaymentMethodStatsDTO.java
\`\`\`java
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentMethodStatsDTO {
    private String method;
    private Double total;
    private Integer count;
    private Double percentage;
}
\`\`\`

---

## Controller Örnekleri

### ExpenseController.java
\`\`\`java
@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {
    
    private final ExpenseService expenseService;
    
    @GetMapping
    public ResponseEntity<List<ExpenseDTO>> getAllExpenses(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String paymentMethod
    ) {
        List<ExpenseDTO> expenses = expenseService.getExpenses(startDate, endDate, category, paymentMethod);
        return ResponseEntity.ok(expenses);
    }
    
    @PostMapping
    public ResponseEntity<ExpenseDTO> createExpense(@Valid @RequestBody ExpenseRequestDTO request) {
        ExpenseDTO created = expenseService.createExpense(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ExpenseDTO> updateExpense(
        @PathVariable String id,
        @Valid @RequestBody ExpenseRequestDTO request
    ) {
        ExpenseDTO updated = expenseService.updateExpense(id, request);
        return ResponseEntity.ok(updated);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable String id) {
        expenseService.deleteExpense(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/monthly")
    public ResponseEntity<List<ExpenseDTO>> getMonthlyExpenses(
        @RequestParam int year,
        @RequestParam int month
    ) {
        List<ExpenseDTO> expenses = expenseService.getExpensesByMonth(year, month);
        return ResponseEntity.ok(expenses);
    }
}
\`\`\`

### BalanceController.java
\`\`\`java
@RestController
@RequestMapping("/api/balance")
@RequiredArgsConstructor
public class BalanceController {
    
    private final BalanceService balanceService;
    
    @GetMapping
    public ResponseEntity<BalanceDTO> getBalance() {
        BalanceDTO balance = balanceService.getCurrentBalance();
        return ResponseEntity.ok(balance);
    }
    
    @PutMapping
    public ResponseEntity<BalanceDTO> updateBalance(@Valid @RequestBody BalanceRequestDTO request) {
        BalanceDTO updated = balanceService.updateBalance(request.getTotal());
        return ResponseEntity.ok(updated);
    }
}
\`\`\`

### StatisticsController.java
\`\`\`java
@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {
    
    private final StatisticsService statisticsService;
    
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryStatsDTO>> getCategoryStats(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) {
        List<CategoryStatsDTO> stats = statisticsService.calculateCategoryStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/payment-methods")
    public ResponseEntity<List<PaymentMethodStatsDTO>> getPaymentMethodStats(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) {
        List<PaymentMethodStatsDTO> stats = statisticsService.calculatePaymentMethodStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/total")
    public ResponseEntity<Map<String, Double>> getTotalExpenses(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) {
        Double total = statisticsService.getTotalExpenses(startDate, endDate);
        return ResponseEntity.ok(Map.of("total", total));
    }
}
\`\`\`

---

## Frontend Entegrasyonu

Frontend'de backend URL'ini ayarlamak için `.env.local` dosyası oluşturun:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
\`\`\`

Tüm localStorage işlemleri yorumlanmış API çağrıları ile değiştirilmelidir. Her dosyada ilgili yerlerde `BACKEND ENTEGRASYONU:` yorumları bulunmaktadır.

---

## Güvenlik

- JWT token kullanımı önerilir
- CORS ayarları yapılmalıdır
- Rate limiting eklenmelidir
- Input validation her endpoint'te yapılmalıdır
- SQL injection'a karşı prepared statements kullanılmalıdır

---

## Test

Postman veya cURL ile test örnekleri:

\`\`\`bash
# Harcama ekleme
curl -X POST http://localhost:8080/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "amount": 150.50,
    "category": "Kahve",
    "description": "Starbucks",
    "date": "2024-01-15T10:30:00Z",
    "paymentMethod": "Garanti"
  }'

# Harcamaları getirme
curl -X GET http://localhost:8080/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN"

# İstatistikleri getirme
curl -X GET http://localhost:8080/api/statistics/categories \
  -H "Authorization: Bearer YOUR_TOKEN"
