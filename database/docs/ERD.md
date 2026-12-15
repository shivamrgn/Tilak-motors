# TilakMotors Entity-Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ AUDITLOG : creates
  USER ||--o{ QUOTE : "created by"
  BOOKING ||--o{ QUOTE : has
  BOOKING ||--o| SHIPMENT : becomes
  BOOKING ||--o{ PAYMENT : "paid via"
  TRUCK ||--o{ SHIPMENT : carries
  DRIVER ||--o{ SHIPMENT : drives
  TRUCK }o--o| DRIVER : "default driver"
  RATECARD }o--|| TRUCK : "by truck type"
  BOOKING }o--o| TRUCK : "preferred truck"
```
