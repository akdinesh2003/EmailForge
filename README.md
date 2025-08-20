# EmailForge 🚀

EmailForge is a powerful, AI-assisted application designed to streamline the process of sending personalized bulk emails. Craft your message, enhance it with AI, manage your recipient list, and send your campaign with ease, all from a sleek and modern interface.

This project was a significant undertaking, requiring deep persistence and complex problem-solving to overcome unique environmental and configuration challenges. The result is a robust and resilient application.

## ✨ Features

- **📧 Rich Email Composer**: Write your emails with a clean and intuitive interface for the subject and message body.
- **🤖 AI-Powered Enhancement**: Leverage the power of Google's Gemini AI to automatically improve your email's subject and content. Simply provide a goal (e.g., Marketing, Announcement), and let the AI do the rest.
- **👥 Flexible Recipient Management**:
  - Add recipients one by one.
  - Paste and add a list of emails in bulk.
  - Easily view and remove recipients from your list.
- **🚀 Bulk Sending with Progress Tracking**: Send your email to hundreds of recipients with a single click and monitor the progress in real-time.
- **✅ Success & Error Handling**: Get clear feedback on the success of your email campaign and detailed error messages if any issues arise.
- **🎨 Modern & Responsive UI**: Built with ShadCN UI and Tailwind CSS for a beautiful and responsive experience on any device.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **AI Integration**: [Google AI & Genkit](https://firebase.google.com/docs/genkit)
- **Email Service**: [Nodemailer](https://nodemailer.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## ⚙️ Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/en) (v18 or later)
- npm or yarn

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone [your-repository-url]
    cd [repository-folder]
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Email Credentials:**
    The application sends emails using Nodemailer via a Gmail account. For security, you need to set up an "App Password" for your Google Account.

    - Go to your Google Account settings: [https://myaccount.google.com/](https://myaccount.google.com/)
    - Enable 2-Step Verification.
    - Go to [App Passwords](https://myaccount.google.com/apppasswords).
    - Generate a new 16-character App Password for this application.

4.  **Set Up Environment Variables:**
    The email sending functionality is configured in `src/ai/flows/send-email.ts`. Open this file and replace the placeholder values with your Gmail address and the 16-character App Password you just generated.

    ```typescript
    // src/ai/flows/send-email.ts

    // ...
    // Directly use your credentials here for testing.
    const emailUser = "your-email@gmail.com"; // 👈 Replace this
    const emailPassword = "xxxx xxxx xxxx xxxx"; // 👈 Replace this with your 16-digit App Password
    // ...
    ```

### Running the Application

This project requires two server processes to run concurrently: the Next.js web server for the UI and the Genkit server for the AI flows.

- **Run the development server:**
  ```bash
  npm run dev
  ```
  This command will start both servers. The application will be available at [http://localhost:9003](http://localhost:9003).

## ✍️ Author

*   **AK DINESH** - https://github.com/akdinesh2003
