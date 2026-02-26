export default function OnboardingPage() {
  return (
    <main className="min-h-screen p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Set up your profile</h1>
      <p className="text-neutral-600 mb-8">
        Resume upload, Gmail/ChatGPT import, and tone selection will go here. For now, configure your profile via the desktop app or the local API.
      </p>
      <p className="text-sm text-neutral-500">
        Desktop app stores data in <code className="bg-neutral-100 px-1 rounded">desktop/data/</code>. Run the desktop app and use the Fill overlay to generate answers.
      </p>
    </main>
  );
}
