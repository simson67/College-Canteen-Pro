USE CollegeCanteenDB;

CREATE TABLE Users (
    UserID    INT IDENTITY(1,1) PRIMARY KEY,
    FullName  NVARCHAR(100) NOT NULL,
    Email     NVARCHAR(150) NOT NULL UNIQUE,
    Phone     NVARCHAR(20)  NULL,
    Password  NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

SELECT * FROM Users;

USE CollegeCanteenDB;

CREATE TABLE Orders (
    OrderID    NVARCHAR(20) PRIMARY KEY,
    UserEmail  NVARCHAR(150) NOT NULL,
    UserName   NVARCHAR(100) NOT NULL,
    Items      NVARCHAR(MAX) NOT NULL,  -- stored as JSON
    Subtotal   DECIMAL(10,2) NOT NULL,
    Discount   DECIMAL(10,2) DEFAULT 0,
    Tax        DECIMAL(10,2) DEFAULT 0,
    Total      DECIMAL(10,2) NOT NULL,
    Payment    NVARCHAR(50)  NOT NULL,
    TxnID      NVARCHAR(50)  NOT NULL,
    Status     NVARCHAR(20)  DEFAULT 'Preparing',
    CreatedAt  DATETIME      DEFAULT GETDATE()
);

CREATE TABLE Invoices (
    InvoiceID  NVARCHAR(20) PRIMARY KEY,
    OrderID    NVARCHAR(20) NOT NULL,
    Customer   NVARCHAR(100) NOT NULL,
    Email      NVARCHAR(150) NOT NULL,
    Phone      NVARCHAR(20)  NULL,
    Items      NVARCHAR(MAX) NOT NULL,
    Total      DECIMAL(10,2) NOT NULL,
    Paid       DECIMAL(10,2) DEFAULT 0,
    Status     NVARCHAR(20)  DEFAULT 'pending',
    Method     NVARCHAR(50)  NOT NULL,
    CreatedAt  DATETIME      DEFAULT GETDATE()
);

select * from Orders;
select*from Invoices;