import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

export default async function AuthErrorPage({ searchParams }) {
  const { error: errorMessage, error_code, error_description } = await searchParams;

  return (
    <div className="flex items-center justify-center h-minus-135">
      <Card className="mt-30 w-96">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Authentication Error</CardTitle>
          <CardDescription>
            There was a problem with the authentication process
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {errorMessage && (
            <p className="text-sm text-muted-foreground">
              <strong>Error:</strong> {errorMessage}
            </p>
          )}
          {error_code && (
            <p className="text-sm text-muted-foreground">
              <strong>Code:</strong> {error_code}
            </p>
          )}
          {error_description && (
            <p className="text-sm text-muted-foreground">
              <strong>Description:</strong> {error_description}
            </p>
          )}
          <ul className="list-disc list-inside mt-2 text-sm text-muted-foreground">
            <li>An expired or invalid link</li>
            <li>A cancelled OAuth process</li>
            <li>A technical issue</li>
          </ul>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/login">Return to Login</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Go to Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}