import '../style.css'

export const metadata = {
  title: 'Notion Nation',
  description: 'Your personal morning briefing powered by Notion'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}