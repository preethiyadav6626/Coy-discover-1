import { Compass } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-20 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
        <Compass className="h-12 w-12 text-muted-foreground/50" aria-hidden="true" />
      </div>
      <div className="max-w-xs space-y-2">
        <h1 className="text-2xl font-bold text-foreground">Home</h1>
        <p className="text-sm text-muted-foreground">
          This tab is reserved for future content. Head to Discover to find connections!
        </p>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Home · Coy Discover',
};
