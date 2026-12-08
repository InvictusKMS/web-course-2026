import './globals.css';

export const metadata = {
  title: 'Zen-Money — учёт финансов',
  description: 'Простой учёт доходов и расходов'
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
