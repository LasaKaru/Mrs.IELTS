import { GraduationCap, Heart } from 'lucide-react'
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t bg-slate-50">
      <div className="container grid gap-8 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-primary">
            <GraduationCap className="h-6 w-6" aria-hidden />
            Mrs.IELTS
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            High-quality IELTS preparation that stays free for everyone — sustained by our
            community of donors and premium members.
          </p>
        </div>

        <nav aria-label="Learn">
          <h3 className="mb-3 text-sm font-semibold">Learn</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/lessons" className="hover:text-primary">Daily lessons</Link></li>
            <li><Link href="/classrooms" className="hover:text-primary">Classrooms</Link></li>
            <li><Link href="/community" className="hover:text-primary">Community</Link></li>
            <li><Link href="/onboarding/assessment" className="hover:text-primary">Free assessment</Link></li>
          </ul>
        </nav>

        <nav aria-label="Support">
          <h3 className="mb-3 text-sm font-semibold">Support the mission</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/donate" className="hover:text-primary">Donate</Link></li>
            <li><Link href="/pricing" className="hover:text-primary">Go premium</Link></li>
            <li><Link href="/register?role=teacher" className="hover:text-primary">Volunteer as a teacher</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h3 className="mb-3 text-sm font-semibold">Legal</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {/* TODO: generate real policies (Termly or lawyer-reviewed) before launch */}
            <li><Link href="/privacy" className="hover:text-primary">Privacy policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary">Terms of service</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          © {new Date().getFullYear()} Mrs.IELTS — free forever, made with
          <Heart className="h-3 w-3 text-rose-500" aria-label="love" /> by volunteers worldwide.
        </span>
      </div>
    </footer>
  )
}
