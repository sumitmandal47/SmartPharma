
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Heart,
  Truck,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-[#f1f8f3]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">

        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-sm text-green-800">
            <ShieldCheck size={18} />
            Healthcare made simpler
          </div>

          <h1 className="mt-7 text-5xl font-bold leading-tight md:text-6xl">
            Your Health.
            <span className="block text-green-700">
              Our Priority.
            </span>
            Every Day.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
            Discover a smarter way to shop for healthcare
            essentials. Find trusted products and manage
            your everyday wellness in one place.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="#products"
              className="flex items-center gap-2 rounded-full bg-green-700 px-7 py-4 font-semibold text-white hover:bg-green-800"
            >
              Shop Medicines
              <ArrowRight size={18} />
            </Link>

            <Link
              href="#about"
              className="rounded-full border border-green-700 px-7 py-4 font-semibold text-green-800 hover:bg-green-50"
            >
              Explore More
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <Heart size={18} className="text-green-700" />
              Healthcare essentials
            </span>

            <span className="flex items-center gap-2">
              <Truck size={18} className="text-green-700" />
              Convenient ordering
            </span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md rounded-3xl border border-green-100 bg-white p-8 shadow-xl">

            <div className="text-center">
              <div className="text-7xl">💊</div>
              <h2 className="mt-5 text-2xl font-bold">
                Smart Healthcare
              </h2>
              <p className="mt-3 text-gray-500">
                Your everyday wellness destination.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-green-50 p-5">
                <div className="text-4xl">🩺</div>
                <p className="mt-3 font-semibold">Healthcare</p>
              </div>

              <div className="rounded-2xl bg-blue-50 p-5">
                <div className="text-4xl">🌿</div>
                <p className="mt-3 font-semibold">Wellness</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-green-700 p-5 text-white">
              <h3 className="font-semibold">
                Your health matters!
              </h3>
              <p className="mt-2 text-sm text-green-100">
                Shop healthcare essentials conveniently.
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
