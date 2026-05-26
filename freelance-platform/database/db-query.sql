-- ============================================================
-- FreelancePlatformDB — Master Schema
-- Run this file on a FRESH database only.
-- If your DB already exists, run the ALTER TABLE section at
-- the bottom instead of the full CREATE statements.
-- ============================================================

CREATE DATABASE IF NOT EXISTS FreelancePlatformDB;
USE FreelancePlatformDB;

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Users (
    UserID              INT PRIMARY KEY AUTO_INCREMENT,
    Name                VARCHAR(255),
    Email               VARCHAR(255) UNIQUE,
    GoogleID            VARCHAR(255),
    ProfileImage        VARCHAR(500),
    CreatedAt           DATETIME DEFAULT CURRENT_TIMESTAMP,

    -- Section A: Identity
    FullName            VARCHAR(255),
    ProfessionalTitle   VARCHAR(255),
    City                VARCHAR(255),
    Timezone            VARCHAR(100),

    -- Section B: Matching
    PrimaryCategory     VARCHAR(100),
    ExperienceLevel     VARCHAR(50),
    Availability        VARCHAR(50),
    AvailabilityStartDate DATE,
    PreferredJobTypes   JSON,
    ProjectDurations    JSON,
    Languages           JSON,

    -- Section C: Domain
    IndustryDomains     JSON,
    FunctionalSpecs     JSON,
    ClientTypes         JSON,

    -- Section D: Tools
    Tools               JSON,
    CloudPlatforms      JSON,
    VersionControls     JSON,

    -- Section E: Portfolio & Credentials
    Bio                 TEXT,
    Experience          VARCHAR(100),
    Portfolio           VARCHAR(500),
    GitHubURL           VARCHAR(500),
    LinkedInURL         VARCHAR(500),
    Education           VARCHAR(500),
    Certifications      JSON,

    -- Section F: Job Alert Preferences
    PreferredPlatforms  JSON,
    ExcludeKeywords     JSON,
    IncludeKeywords     JSON,
    MinProjectBudget    VARCHAR(50),
    AlertFrequency      VARCHAR(50),
    AlertChannels       JSON
);

-- ── Skills ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Skills (
    SkillID     INT PRIMARY KEY AUTO_INCREMENT,
    SkillName   VARCHAR(255)
);

-- ── UserSkills ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS UserSkills (
    UserSkillID INT PRIMARY KEY AUTO_INCREMENT,
    UserID      INT,
    SkillID     INT,
    FOREIGN KEY (UserID) REFERENCES Users(UserID),
    FOREIGN KEY (SkillID) REFERENCES Skills(SkillID)
);

-- ── Leads ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Leads (
    LeadID      INT PRIMARY KEY AUTO_INCREMENT,
    Title       VARCHAR(255),
    Description TEXT,
    Summary     TEXT,
    Budget      VARCHAR(100),
    TechStack   VARCHAR(255),
    Source      VARCHAR(255),
    SourceURL   VARCHAR(500),
    ClientEmail VARCHAR(255),
    CreatedAt   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── SavedLeads ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS SavedLeads (
    SavedID        INT AUTO_INCREMENT PRIMARY KEY,
    UserID         INT NOT NULL,
    LeadID         INT NOT NULL,
    ProposalStatus VARCHAR(50) DEFAULT 'pending',
    SavedAt        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES Users(UserID),
    FOREIGN KEY (LeadID) REFERENCES Leads(LeadID)
);

-- ── Seed: Skills ───────────────────────────────────────────
INSERT IGNORE INTO Skills (SkillName) VALUES
('React'), ('Node.js'), ('MongoDB'), ('MySQL'), ('Express'),
('React Native'), ('Tailwind CSS'), ('TypeScript'), ('Next.js'),
('Firebase'), ('GraphQL'), ('Python'), ('Flutter'), ('Vue.js');

-- ── Seed: Leads ────────────────────────────────────────────
INSERT IGNORE INTO Leads (Title, Description, Summary, Budget, TechStack, Source, SourceURL, ClientEmail) VALUES
('React Dashboard for Logistics Company',
 'Need a modern admin dashboard with charts, tables, and real-time data. Delivery tracking panel included.',
 'Admin dashboard with charts and real-time delivery tracking for a logistics company.',
 '₹15,000 - ₹25,000', 'React, Tailwind, Chart.js', 'LinkedIn',
 'https://www.linkedin.com/jobs/', 'client1@example.com'),

('MERN Stack E-commerce Website',
 'Full e-commerce site with product listings, cart, checkout, and admin panel. Payment via Razorpay.',
 'Full-stack e-commerce platform with Razorpay integration and admin panel.',
 '₹30,000 - ₹50,000', 'MongoDB, Express, React, Node.js', 'Upwork',
 'https://www.upwork.com/freelance-jobs/', 'client2@example.com'),

('React Native App for Restaurant',
 'Food ordering mobile app for iOS and Android. Menu, cart, OTP login, order tracking.',
 'Cross-platform food ordering app with OTP login and real-time order tracking.',
 '₹20,000 - ₹35,000', 'React Native, Firebase', 'Telegram',
 'https://t.me/freelance_projects_india', 'client3@example.com'),

('Portfolio Website for CA Firm',
 'Clean professional website with services page, team section, contact form, and blog.',
 'Professional portfolio site for a CA firm with blog and contact form.',
 '₹8,000 - ₹12,000', 'React, Tailwind CSS', 'WhatsApp Group',
 'https://chat.whatsapp.com/freelance', 'client4@example.com'),

('Inventory Management System',
 'Web app to manage stock, suppliers, purchase orders and generate reports. Multi-user with roles.',
 'Multi-role inventory web app with stock management and report generation.',
 '₹40,000 - ₹60,000', 'React, Node.js, MySQL', 'Freelancer.com',
 'https://www.freelancer.com/jobs/', 'client5@example.com'),

('Landing Page for SaaS Product',
 'Single page marketing site with animations, pricing table, testimonials, and CTA.',
 'Animated SaaS landing page with pricing table and testimonials.',
 '₹5,000 - ₹10,000', 'React, Framer Motion', 'LinkedIn',
 'https://www.linkedin.com/jobs/', 'client6@example.com'),

('Hospital Appointment Booking System',
 'Doctor listing, slot booking, patient dashboard, and admin panel for a private clinic.',
 'Clinic booking system with doctor listings, slot management, and patient dashboard.',
 '₹25,000 - ₹40,000', 'React, Node.js, MySQL', 'Upwork',
 'https://www.upwork.com/freelance-jobs/', 'client7@example.com'),

('Real Estate Website with Filters',
 'Property listings with advanced filters, map integration, and inquiry form.',
 'Real estate platform with map integration, advanced filters, and inquiry forms.',
 '₹18,000 - ₹28,000', 'React, Node.js, Google Maps API', 'Facebook Group',
 'https://www.facebook.com/groups/freelanceprojects', 'client8@example.com');


-- ============================================================
-- EXISTING DATABASE? Run only the lines below.
-- These use IF NOT EXISTS / ignore errors on columns that
-- already exist — safe to run multiple times.
-- ============================================================

-- New columns on Users (skip if already added)
ALTER TABLE Users
    ADD COLUMN IF NOT EXISTS FullName            VARCHAR(255),
    ADD COLUMN IF NOT EXISTS ProfessionalTitle   VARCHAR(255),
    ADD COLUMN IF NOT EXISTS City                VARCHAR(255),
    ADD COLUMN IF NOT EXISTS Timezone            VARCHAR(100),
    ADD COLUMN IF NOT EXISTS PrimaryCategory     VARCHAR(100),
    ADD COLUMN IF NOT EXISTS ExperienceLevel     VARCHAR(50),
    ADD COLUMN IF NOT EXISTS Availability        VARCHAR(50),
    ADD COLUMN IF NOT EXISTS AvailabilityStartDate DATE,
    ADD COLUMN IF NOT EXISTS PreferredJobTypes   JSON,
    ADD COLUMN IF NOT EXISTS ProjectDurations    JSON,
    ADD COLUMN IF NOT EXISTS Languages           JSON,
    ADD COLUMN IF NOT EXISTS IndustryDomains     JSON,
    ADD COLUMN IF NOT EXISTS FunctionalSpecs     JSON,
    ADD COLUMN IF NOT EXISTS ClientTypes         JSON,
    ADD COLUMN IF NOT EXISTS Tools               JSON,
    ADD COLUMN IF NOT EXISTS CloudPlatforms      JSON,
    ADD COLUMN IF NOT EXISTS VersionControls     JSON,
    ADD COLUMN IF NOT EXISTS GitHubURL           VARCHAR(500),
    ADD COLUMN IF NOT EXISTS LinkedInURL         VARCHAR(500),
    ADD COLUMN IF NOT EXISTS Education           VARCHAR(500),
    ADD COLUMN IF NOT EXISTS Certifications      JSON,
    ADD COLUMN IF NOT EXISTS PreferredPlatforms  JSON,
    ADD COLUMN IF NOT EXISTS ExcludeKeywords     JSON,
    ADD COLUMN IF NOT EXISTS IncludeKeywords     JSON,
    ADD COLUMN IF NOT EXISTS MinProjectBudget    VARCHAR(50),
    ADD COLUMN IF NOT EXISTS AlertFrequency      VARCHAR(50),
    ADD COLUMN IF NOT EXISTS AlertChannels       JSON;

-- Summary and SourceURL on Leads (skip if already added)
ALTER TABLE Leads
    ADD COLUMN IF NOT EXISTS Summary    TEXT,
    ADD COLUMN IF NOT EXISTS SourceURL  VARCHAR(500);
