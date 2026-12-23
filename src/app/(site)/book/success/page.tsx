import { permanentRedirect } from "next/navigation";

export default function BookSuccessPage() {
  permanentRedirect("/book");
}
