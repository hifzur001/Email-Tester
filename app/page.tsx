'use client';

import { useState } from 'react';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle, Mail, BarChart3, Zap } from 'lucide-react';

interface SubjectLineAnalysis {
	length: number;
	spamScore: number;
	openRatePredict: number;
	insights: string[];
	spamTriggers: string[];
}

export default function EmailTesterPage() {
	const [subjectLine, setSubjectLine] = useState('');
	const [analysis, setAnalysis] = useState<SubjectLineAnalysis | null>(null);
	const [isAnalyzing, setIsAnalyzing] = useState(false);

	const analyzeSubjectLine = async (
		subject: string
	): Promise<SubjectLineAnalysis> => {
		const response = await fetch('/api/analyze-subject', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ subjectLine: subject }),
		});

		if (!response.ok) {
			throw new Error('Analysis failed');
		}

		return response.json();
	};

	const handleAnalyze = async () => {
		if (!subjectLine.trim()) return;

		setIsAnalyzing(true);
		try {
			const result = await analyzeSubjectLine(subjectLine);
			setAnalysis(result);
		} catch (error) {
			console.error('Analysis failed:', error);
		} finally {
			setIsAnalyzing(false);
		}
	};

	const getSpamScoreColor = (score: number) => {
		if (score < 30) return 'text-green-600';
		if (score < 60) return 'text-yellow-600';
		return 'text-red-600';
	};

	const getSpamScoreLabel = (score: number) => {
		if (score < 30) return 'Low Risk';
		if (score < 60) return 'Medium Risk';
		return 'High Risk';
	};

	return (
		<div className="min-h-screen bg-background">
			{/* Header */}
			<header className="border-b border-border bg-card">
				<div className="container mx-auto px-4 py-4">
					<div className="flex items-center gap-3">
						<Mail className="h-8 w-8 text-primary" />
						<div>
							<h1 className="text-2xl font-bold text-foreground">
								Email Subject Line Tester
							</h1>
							<p className="text-sm text-muted-foreground">
								Optimize your email campaigns with professional
								analysis
							</p>
						</div>
					</div>
				</div>
			</header>

			<main className="container mx-auto px-4 py-8 max-w-4xl">
				{/* Input Section */}
				<Card className="mb-8">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Zap className="h-5 w-5 text-primary" />
							Test Your Subject Line
						</CardTitle>
						<CardDescription>
							Enter your email subject line below to get instant
							feedback on length, spam score, and optimization
							tips.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Input
								placeholder="Enter your email subject line here..."
								value={subjectLine}
								onChange={e => setSubjectLine(e.target.value)}
								className="text-lg"
								maxLength={100}
								suppressHydrationWarning={true}
							/>
							<div className="flex justify-between text-sm text-muted-foreground">
								<span>
									Character count: {subjectLine.length}/100
								</span>
								<span>Optimal length: 30-50 characters</span>
							</div>
						</div>
						<Button
							onClick={handleAnalyze}
							disabled={!subjectLine.trim() || isAnalyzing}
							className="w-full"
						>
							{isAnalyzing
								? 'Analyzing...'
								: 'Analyze Subject Line'}
						</Button>
					</CardContent>
				</Card>

				{/* Results Section */}
				{analysis && (
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{/* Metrics Cards */}
						<Card>
							<CardHeader className="pb-3">
								<CardTitle className="text-sm font-medium text-muted-foreground">
									Character Length
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold text-foreground">
									{analysis.length}
								</div>
								<div className="text-sm text-muted-foreground mt-1">
									{analysis.length < 30
										? 'Too short'
										: analysis.length > 50
										? 'Too long'
										: 'Good length'}
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="pb-3">
								<CardTitle className="text-sm font-medium text-muted-foreground">
									Spam Score
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div
									className={`text-2xl font-bold ${getSpamScoreColor(
										analysis.spamScore
									)}`}
								>
									{analysis.spamScore}%
								</div>
								<div className="text-sm text-muted-foreground mt-1">
									{getSpamScoreLabel(analysis.spamScore)}
								</div>
								<Progress
									value={analysis.spamScore}
									className="mt-2"
								/>
							</CardContent>
						</Card>

						<Card>
							<CardHeader className="pb-3">
								<CardTitle className="text-sm font-medium text-muted-foreground">
									Open Rate Prediction
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold text-primary">
									{analysis.openRatePredict}%
								</div>
								<div className="text-sm text-muted-foreground mt-1">
									{analysis.openRatePredict > 60
										? 'Excellent'
										: analysis.openRatePredict > 40
										? 'Good'
										: 'Needs work'}
								</div>
							</CardContent>
						</Card>

						{/* Spam Triggers */}
						{analysis.spamTriggers.length > 0 && (
							<Card className="md:col-span-2 lg:col-span-3">
								<CardHeader>
									<CardTitle className="flex items-center gap-2 text-destructive">
										<AlertCircle className="h-5 w-5" />
										Spam Risk Factors
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="flex flex-wrap gap-2">
										{analysis.spamTriggers.map(
											(trigger, index) => (
												<Badge
													key={index}
													variant="destructive"
												>
													{trigger}
												</Badge>
											)
										)}
									</div>
								</CardContent>
							</Card>
						)}

						{/* Insights */}
						<Card className="md:col-span-2 lg:col-span-3">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<BarChart3 className="h-5 w-5 text-primary" />
									Optimization Insights
								</CardTitle>
							</CardHeader>
							<CardContent>
								<ul className="space-y-2">
									{analysis.insights.map((insight, index) => (
										<li
											key={index}
											className="flex items-start gap-2"
										>
											<CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
											<span className="text-sm text-foreground">
												{insight}
											</span>
										</li>
									))}
								</ul>
							</CardContent>
						</Card>
					</div>
				)}

				{/* Footer */}
				<footer className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
					<p>
						Professional email subject line analysis tool • Built
						for marketers and email professionals
					</p>
				</footer>
			</main>
		</div>
	);
}
