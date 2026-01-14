'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Sparkles, Image as ImageIcon, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const SUBJECT_OPTIONS = [
  { label: 'Blog Post List', value: 'blog post list' },
  { label: 'Social Media Feed', value: 'social media feed' },
  { label: 'Product Gallery', value: 'product gallery' },
];

const CARD_STYLE_OPTIONS = [
  { label: 'Soft, off-white background card', value: 'soft, off-white background card' },
  { label: 'Generous white space', value: 'generous white space' },
  { label: 'Subtle drop shadow', value: 'subtle drop shadow' },
];

const TYPOGRAPHY_OPTIONS = [
  { label: 'Sans-serif', value: 'sans-serif' },
  { label: 'Modern Serif', value: 'modern serif' },
];

const COLOR_PALETTE_OPTIONS = [
  { label: 'Muted and Professional', value: 'muted and professional' },
  { label: 'Warm and Inviting', value: 'warm and inviting' },
  { label: 'Vibrant but Balanced', value: 'vibrant but balanced' },
];

const VIBE_OPTIONS = [
  { label: 'Universal', value: 'universal' },
  { label: 'Warm & Friendly', value: 'warm' },
  { label: 'Sleek & Professional', value: 'sleek' },
  { label: 'Modern & Dark-Mode', value: 'dark' },
];

export default function ImageGeneratorPage() {
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0].value);
  const [cardStyle, setCardStyle] = useState(CARD_STYLE_OPTIONS[0].value);
  const [typography, setTypography] = useState(TYPOGRAPHY_OPTIONS[0].value);
  const [colorPalette, setColorPalette] = useState(COLOR_PALETTE_OPTIONS[0].value);
  const [vibe, setVibe] = useState(VIBE_OPTIONS[0].value);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePrompt = () => {
    setIsGenerating(true);
    setTimeout(() => {
      let prompt = `A high-fidelity UI/UX design for a ${subject}, showcasing a modern and elegant interface. The design is completely borderless, using strategic visual separation instead of lines.\n\n`;

    let currentCardStyle = cardStyle;
    let currentColorPalette = colorPalette;
    let currentTypography = typography;

    if (vibe === 'warm') {
      currentCardStyle = 'softly rounded card with a very subtle, warm background color. Separation is achieved through generous padding and margins';
      currentColorPalette = 'warm and inviting, using soft beiges, light grays, and a single friendly accent color like coral or sage green';
      currentTypography = 'modern serif';
    } else if (vibe === 'sleek') {
      currentCardStyle = 'strict grid, separated by ample white space. Hover states reveal a very subtle, single-pixel drop shadow to add depth';
      currentColorPalette = 'primarily monochromatic, using shades of gray and white, with sharp, high-contrast text for maximum readability and a single strong accent color for links and buttons';
      currentTypography = 'sans-serif';
    } else if (vibe === 'dark') {
      currentCardStyle = 'subtle, translucent background panels with a glassmorphism effect against a darker background. A soft, glowing edge appears on hover';
      currentColorPalette = 'sophisticated dark theme, using charcoal gray and off-white text, with vibrant, glowing neon accents like cyan or magenta for interactive elements';
      currentTypography = 'sans-serif';
    }

    prompt += `Each post is defined by a ${currentCardStyle}. The layout is clean and uncluttered, with excellent use of negative space to create a breathable, easy-to-read experience.\n\n`;
    prompt += `Typography is clear and hierarchical, using a ${currentTypography} font. The color palette is ${currentColorPalette}. Include elements like user avatars, headlines, and short text snippets.\n\n`;
    prompt += `Style: UI design, Figma, Behance, minimalist, sophisticated, high detail.`;

      setGeneratedPrompt(prompt);
      setIsGenerating(false);
    }, 800);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-[#121212] transition-colors duration-500 p-8 md:p-16">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">AI Image Prompt Generator</h1>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium">Create borderless & beautiful UI designs</p>
          </div>
          <Link href="/">
            <Button variant="ghost" className="rounded-full">Back to Home</Button>
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <Card className="border-none shadow-sm rounded-3xl bg-white dark:bg-zinc-900/50">
            <CardHeader>
              <CardTitle className="text-lg">Configure Prompt</CardTitle>
              <CardDescription>Select your design preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Design Vibe</Label>
                <Select value={vibe} onValueChange={setVibe}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select vibe" />
                  </SelectTrigger>
                  <SelectContent>
                    {VIBE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {vibe === 'universal' && (
                <>
                  <div className="space-y-2">
                    <Label>Card Style</Label>
                    <Select value={cardStyle} onValueChange={setCardStyle}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select card style" />
                      </SelectTrigger>
                      <SelectContent>
                        {CARD_STYLE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Color Palette</Label>
                    <Select value={colorPalette} onValueChange={setColorPalette}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select color palette" />
                      </SelectTrigger>
                      <SelectContent>
                        {COLOR_PALETTE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label>Typography</Label>
                <Select value={typography} onValueChange={setTypography}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select typography" />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPOGRAPHY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={generatePrompt}
                disabled={isGenerating}
                className="w-full rounded-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 h-11"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Prompt
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-3xl bg-white dark:bg-zinc-900/50 min-h-[300px] flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="text-lg">Generated Prompt</CardTitle>
                  <CardDescription>Copy this to your AI image generator</CardDescription>
                </div>
                {generatedPrompt && (
                  <Button size="icon" variant="ghost" onClick={copyToClipboard} className="rounded-full">
                    {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                )}
              </CardHeader>
              <CardContent className="flex-1">
                {generatedPrompt ? (
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 text-sm text-zinc-700 dark:text-zinc-300 font-mono whitespace-pre-wrap border border-zinc-100 dark:border-zinc-800">
                    {generatedPrompt}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-400 space-y-3 opacity-50 py-12">
                    <Sparkles className="h-12 w-12" />
                    <p className="text-sm font-medium">Configure and generate a prompt</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-3xl bg-[#f5f5f0] dark:bg-zinc-900/30 overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg">Preview</CardTitle>
                <CardDescription>Visualizing the {vibe} aesthetic</CardDescription>
              </CardHeader>
              <CardContent>
                <div className={cn(
                  "aspect-video rounded-2xl flex items-center justify-center border transition-all duration-500 relative group overflow-hidden",
                  vibe === 'dark' ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200/50"
                )}>
                  {vibe === 'dark' ? (
                    <div className="absolute inset-0 bg-gradient-to-br from-charcoal-800 to-zinc-900 opacity-50" />
                  ) : vibe === 'warm' ? (
                    <div className="absolute inset-0 bg-[#faf9f6]" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-100 to-white dark:from-zinc-800 dark:to-zinc-900 opacity-50" />
                  )}
                  
                  <div className="relative flex flex-col items-center gap-4 w-full px-8">
                    <div className="flex gap-3 w-full">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className={cn(
                          "flex-1 h-24 rounded-xl shadow-sm transition-all duration-500",
                          vibe === 'dark' ? "bg-zinc-800/50 backdrop-blur-md border border-zinc-700/50" : "bg-white",
                          vibe === 'warm' ? "rounded-2xl" : "rounded-lg"
                        )} />
                      ))}
                    </div>
                    <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
                    <div className="h-4 w-1/3 bg-zinc-100 dark:bg-zinc-900 rounded-full" />
                    
                    {vibe === 'dark' && (
                      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-cyan-500/20 blur-3xl rounded-full" />
                    )}
                    {vibe === 'warm' && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-coral-500" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
