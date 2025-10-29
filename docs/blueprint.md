# **App Name**: Sehat AI

## Core Features:

- User Authentication: Allow users to securely sign up, log in, and manage their accounts using Firebase Authentication.
- Profile Management: Enable users to create and edit their profiles, storing personal information such as name, age, gender, weight, and height in Firestore.
- Symptom Entry: Provide a form for users to enter their symptoms, allergies, and medical history, storing the data in Firestore for analysis.
- AI Symptom Analysis (Dummy): Provide a placeholder for AI-driven symptom analysis. Currently, it displays a static response, but will later integrate with Gemini CLI to provide real analysis.
- Data Display: Show the entered symptoms and provide the output from the analysis in an easy-to-read format.
- Recent Analysis Display: Display a section on the dashboard showing recent analyses from Firestore. This feature provides users with easy access to their history of symptom analyses.
- Data Protection: Protect pages using authentication, and retrieve only data for the logged-in user.

## Style Guidelines:

- Primary color: Calming Blue (#3B82F6), reminiscent of trust and health.
- Background color: Soft Light Gray (#F9FAFB), for a clean and modern look.
- Accent color: Fresh Green (#10B981), complementing the blue for a balanced, healthy theme.
- Body and headline font: 'Inter' (sans-serif) for a modern, readable design.
- Use health-themed icons (e.g., heart, plus sign) from a library like FontAwesome, in the primary blue color.
- Employ rounded cards with 20px corner radius and soft shadows for depth and a modern feel.
- Incorporate subtle animations like loading spinners during data fetching and smooth transitions on hover effects.