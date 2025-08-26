import type React from 'react';
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';

export const metadata: Metadata = {
	title: 'Email Subject Line Tester',
	description:
		'Analyze and improve your email subject lines to avoid spam filters.',
	generator: 'React, Next.js, Tailwind CSS',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning={true}>
			<body
				className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}
				suppressHydrationWarning={true}
			>
				{children}
			</body>
		</html>
	);
}
