# CommunityDay

CommunityDay is a cross-platform event companion app built with Expo and React Native. It is designed for conference and community-style events where attendees need a single place to register, browse the agenda, vote on session topics, discover experts, connect with other participants, and manage their own event profile.

The current sample content in the app is centered around a fiscalization and compliance event, but the product structure is generic and can be adapted to other conference formats.

## What the application does

CommunityDay covers both the attendee experience and the organizer workflow.

### Attendee features

- Whitelist-based registration, so only approved email addresses can create an account
- Email and password authentication through Firebase Auth
- A personalized home screen with the next session, daily schedule highlights, and suggested people to connect with
- An agenda screen with sessions grouped by event day
- Session details with topic voting, so attendees can signal what they want speakers to focus on
- An experts directory grouped by country, with availability slots and expert detail pages
- Networking features with connection requests, pending approvals, accepted connections, and LinkedIn access after a connection is accepted
- A profile area for editing personal details, interests, food preferences, allergy notes, and networking visibility

### Organizer and admin features

- Admin-only area protected by role checks
- User management with role changes between attendee, speaker, and admin
- Lecture management with create, edit, and delete flows
- Expert management with editable availability slots
- Whitelist management for approved attendee emails
- Food preference reporting for logistics and catering planning
- Poll overview for reviewing session-topic voting results
- Admin-triggered reminder and poll notifications through Firebase Cloud Functions

### Practical developer conveniences

- Built-in development sessions for quickly opening attendee and admin flows during local testing
- Demo data fallbacks for lectures, experts, users, and connections, which makes the app easier to preview before the backend is fully populated
- Firestore local caching and AsyncStorage-backed auth persistence for a smoother mobile experience

## Applied technologies

| Layer | Technology | Why it is used |
| --- | --- | --- |
| Mobile app | React Native 0.81 + React 19 | One codebase for mobile UI with modern React patterns |
| App framework | Expo 54 | Fast local development, native integrations, and simpler distribution |
| Navigation | Expo Router | File-based routing for auth, tabs, admin flows, and detail screens |
| UI system | React Native Paper | Material-based components, theming, cards, dialogs, chips, forms |
| State management | Zustand | Lightweight client state for auth, agenda state, and connections |
| Language | TypeScript | Strong typing across screens, services, stores, and Firebase models |
| Backend | Firebase | Authentication, Firestore database, and server-side functions |
| Database | Cloud Firestore | Stores users, lectures, votes, experts, connections, and whitelist entries |
| Notifications | Expo Notifications | Device permission flow, local notifications, and notification routing |
| Serverless backend | Firebase Cloud Functions v2 | Sends connection, lecture reminder, and poll notifications |
| Persistence | AsyncStorage + Firestore local cache | Keeps auth sessions and cached data available on device |
| Tooling | ESLint | Basic static analysis and code quality checks |

## Architecture overview

The project is split into three main parts:

- `app/` contains the Expo Router screens and route groups for authentication, main tabs, and the admin area.
- `src/` contains reusable components, hooks, stores, services, theme setup, utility functions, types, and demo seed data.
- `functions/` contains Firebase Cloud Functions used for server-side notification workflows.

### Core app flows

1. A user signs in or registers through a whitelist check.
2. Auth state is restored through Firebase Auth and synchronized into Zustand.
3. Screens load event data from Firestore through service modules in `src/services/`.
4. If backend data is missing in key areas, the app can fall back to demo content for easier preview and development.
5. Admin actions update Firestore directly from the app and can trigger callable Cloud Functions for notifications.

## Main modules

### Authentication and access control

- Whitelist validation before registration
- Firebase Auth login and session restoration
- Role-aware routing for attendees and admins

### Agenda and session voting

- Session list by day
- Session detail pages
- Topic voting with updated vote totals after each action

### Experts and networking

- Country-grouped expert directory
- Expert availability overview
- User profile pages with connection requests and accepted-connection actions

### Profile and event logistics

- Edit profile form
- Interest selection
- Food preferences and allergy notes
- Connection request visibility toggle
- Password change flow

### Admin workspace

- Users
- Lectures
- Experts
- Whitelist
- Food report
- Poll results

## Project structure

```text
CommunityDay/
|- app/                  # Expo Router screens
|- src/
|  |- components/        # Reusable UI pieces
|  |- data/              # Demo users, lectures, experts, connections
|  |- hooks/             # Screen-level behavior hooks
|  |- providers/         # App providers
|  |- services/          # Firebase and domain services
|  |- stores/            # Zustand stores
|  |- theme/             # React Native Paper theme setup
|  |- types/             # Shared TypeScript models
|  `- utils/             # Constants, helpers, validators
|- functions/            # Firebase Cloud Functions
|- firestore.rules       # Firestore access rules
|- firebase.json         # Firebase project configuration
`- app.json              # Expo configuration
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- Expo Go or an Android/iOS simulator
- Firebase CLI if you want to deploy rules or Cloud Functions

### Install dependencies

```bash
npm install
cd functions
npm install
cd ..
```

### Run the application

```bash
npm run start
```

Other useful commands:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

### Run or deploy Cloud Functions

```bash
cd functions
npm run build
```

You can then use the Firebase CLI to serve emulators or deploy the functions package.

## Firebase integration notes

The app is already wired to Firebase services from `src/services/firebase.ts`. If you want to adapt this project for your own event or organization, the usual setup is:

1. Replace the Firebase project configuration.
2. Configure Firestore collections for users, lectures, experts, votes, connections, and whitelist entries.
3. Deploy Firestore rules from `firestore.rules`.
4. Build and deploy the Cloud Functions in `functions/`.

## Why this stack fits the app

This stack is a strong fit for CommunityDay because it combines fast cross-platform delivery on the frontend with a managed backend that supports authentication, document-based event data, and server-side notification workflows. Expo keeps the mobile developer experience simple, React Native Paper speeds up the UI layer, Zustand keeps client state lightweight, and Firebase removes the need for a custom backend for the main event features.
