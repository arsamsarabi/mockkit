import type { Metadata } from 'next'
import { Ubuntu_Sans, Ubuntu_Mono } from 'next/font/google'
import './globals.css'

const ubuntuSans = Ubuntu_Sans({
	variable: '--font-ubuntu-sans',
	subsets: ['latin'],
})

const ubuntuMono = Ubuntu_Mono({
	variable: '--font-ubuntu-mono',
	subsets: ['latin'],
	weight: ['400', '700'],
})

export const metadata: Metadata = {
	title: 'Mockkit React | Weather App',
	description: 'Mockkit React Example Weather App',
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="en">
			<body className={`${ubuntuSans.variable} ${ubuntuMono.variable} antialiased`}>
				{children}
			</body>
		</html>
	)
}
