import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/**
 * Company Portal Root Page.
 * Automatically routes /company to the primary Company Dashboard (/company/dashboard),
 * preventing 404 errors for bookmarks, direct URL navigation, or post-login redirects.
 */
export default function CompanyRootPage() {
  redirect('/company/dashboard');
}
