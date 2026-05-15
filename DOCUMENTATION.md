# Documentation: Gandha-Siri – Smart Sandalwood Protection and Monitoring System

## 1. Abstract
Gandha-Siri is a cutting-edge digital platform designed to empower sandalwood farmers by combining IoT-based monitoring with Generative AI. The system addresses the critical problem of illegal harvesting and smuggling of Santalum album (Sandalwood) through digital tree registration, geo-tagging, growth tracking, and real-time security alerts.

## 2. Introduction
Sandalwood is a precious natural resource of immense cultural and economic value in India. However, its high market price makes it a primary target for illegal activities. Traditional guarding methods are often insufficient. Gandha-Siri provides a comprehensive Android and Web ecosystem for smarter, data-driven farming and protection.

## 3. Problem Statement
Farmers currently struggle with:
- **Lack of Legal Records**: Difficulty in proving ownership to forest departments.
- **Vulnerability to Theft**: Absence of real-time monitoring and early warning systems.
- **Growth Information Gap**: Uncertainty regarding maturity and harvest-readiness.
- **Regulatory Complexity**: Difficulty in navigating felling and transport permissions.

## 4. Proposed System
The proposed system implements:
- **Digital Ledger**: A tamper-proof tree registration system.
- **AI Consultation**: Gemini-powered chatbot for 24/7 farming advice.
- **Security Matrix**: Multi-tier alert system with panic triggers and sensor integration.
- **Geo-Mapping**: Accurate coordinate tracking for every registered tree.

## 5. System Architecture
- **Frontend**: React (Web/PWA) for the interactive dashboard.
- **Backend (Intelligence)**: Google AI Studio (Gemini 3 Flash) for generative logic.
- **Database**: Local Storage/IndexedDB (Room Database for Android variant) for offline-first capabilities.
- **Mapping**: Google Maps API for real-time location visualization.

## 6. Technical Implementation (Android Variant)
For the native Android implementation, the following components are used:
- **Language**: Kotlin
- **Persistence**: Room Database (Entity-DAO-Repository-ViewModel pattern).
- **UI**: XML with Material Design 3.
- **Networking**: Retrofit for Gemini API calls.
- **Services**: WorkManager for growth update reminders.

## 7. Android Project Structure (Source Reference)
The project is structured into:
- `/ui`: Activity and Fragment classes.
- `/data`: Room entities and DAO interfaces.
- `/services`: Gemini API integration client.
- `/res/layout`: XML design files for the dashboard and registration forms.

## 8. Impact Goals
- **Resource Conservation**: Protecting the genetic diversity of sandalwood.
- **Economic Security**: Ensuring farmers reap the benefits of their long-term investment.
- **Anti-Smuggling**: Creating a digital paper trail that deters illegal trade.

## 9. Conclusion
Gandha-Siri represents the next generation of smart forestry. By bridging the gap between traditional agriculture and modern AI, we create a sustainable future for sandalwood cultivation.
