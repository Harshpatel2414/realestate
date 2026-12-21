import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

/** Unknown URLs get the site's header/footer around the 404 message. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
