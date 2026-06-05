CREATE DATABASE IF NOT EXISTS SMS;
USE SMS;

CREATE TABLE IF NOT EXISTS users (
  userid INT AUTO_INCREMENT PRIMARY KEY,
  userName VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS stockin (
  stockinId INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  itemname VARCHAR(150) NOT NULL,
  description TEXT,
  quantityin INT NOT NULL DEFAULT 0,
  totalquantityin INT NOT NULL DEFAULT 0,
  suppliername VARCHAR(150),
  stockindate DATE NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(userid)
);

CREATE TABLE IF NOT EXISTS stockout (
  stockoutId INT AUTO_INCREMENT PRIMARY KEY,
  stockInId INT,
  userId INT NOT NULL,
  stockoutDate DATE NOT NULL,
  totalquantityout INT NOT NULL DEFAULT 0,
  quantityout INT NOT NULL DEFAULT 0,
  FOREIGN KEY (stockInId) REFERENCES stockin(stockinId),
  FOREIGN KEY (userId) REFERENCES users(userid)
);
