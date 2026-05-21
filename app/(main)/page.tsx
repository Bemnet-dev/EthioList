"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Building2,
  Car,
  CircleDollarSign,
  Compass,
  Home as HomeIcon,
  KeyRound,
  Landmark,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import exclusivityImage from "@/src/assets/images/regenerated_image_1777919477660.png";
import heroImage from "@/src/assets/images/regenerated_image_1777920930012.png";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string | number;
  title: string;
  type?: string;
  location?: string;
  price?: string;
  images?: string[];
  specs?: { value?: string }[];
};

const categories = [
  {
    icon: HomeIcon,
    title: "Homes",
    detail: "Apartments, villas, compounds, and investment homes.",
    color: "bg-[#f4c430]",
  },
  {
    icon: Landmark,
    title: "Land",
    detail: "Urban plots, farmland, and long-hold parcels.",
    color: "bg-[#0b6b4f]",
  },
  {
    icon: Car,
    title: "Cars",
    detail: "Verified vehicles with clean ownership paths.",
    color: "bg-[#b22234]",
  },
];

const trustSteps = [
  {
    icon: BadgeCheck,
    title: "Verified details",
    body: "We highlight listings with stronger ownership, location, and media signals.",
  },
  {
    icon: KeyRound,
    title: "Inspection-ready",
    body: "Move from discovery into visits, calls, and document review without hunting for context.",
  },
  {
    icon: CircleDollarSign,
    title: "Clear decisions",
    body: "Compare price, location, category, and saved assets with fewer distractions.",
  },
];

export default function Home() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "24%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "42%"]);
  const panelY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [featured, setFeatured] = useState<Listing[]>([]);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const loadFavorites = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from("favorites")
          .select("listing_id")
          .eq("user_id", user.id);

        if (!error && data) {
          setFavorites(data.map((favorite) => favorite.listing_id.toString()));
        }
      } catch (e) {
        console.warn("Favorites table might not exist yet:", e);
      }
    };

    loadFavorites();
  }, [user]);

  useEffect(() => {
    const loadFeatured = async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("status", "Active")
        .order("created_at", { ascending: false })
        .limit(3);

      if (!error && data) {
        setFeatured(data);
      }
    };

    loadFeatured();
  }, []);

  const toggleFavorite = async (e: React.MouseEvent, listingId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push("/login");
      return;
    }

    const isFav = favorites.includes(listingId);

    if (isFav) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("listing_id", listingId);

      if (!error) {
        setFavorites(favorites.filter((id) => id !== listingId));
      }
    } else {
      const { error } = await supabase
        .from("favorites")
        .insert([{ user_id: user.id, listing_id: listingId }]);

      if (!error) {
        setFavorites([...favorites, listingId]);
      }
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#fff8e7] text-[#10251c]">
      <section ref={heroRef} className="relative min-h-[118svh] overflow-hidden bg-[#073b2d]">
        <motion.div className="absolute inset-0" style={{ y: imageY, scale: imageScale }}>
          <Image
            src={heroImage}
            alt="Premium listing in Ethiopia"
            fill
            priority
            className="object-cover object-center"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(3,42,31,0.96)_0%,rgba(7,59,45,0.76)_48%,rgba(178,34,52,0.20)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#fff8e7] to-transparent" />

        <motion.div
          style={{ y: contentY }}
          className="relative z-10 mx-auto flex min-h-screen w-full max-w-screen-2xl items-center px-6 py-16 md:px-12"
        >
          <div className="max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="mb-7 inline-flex items-center gap-2 border border-[#f4c430]/50 bg-white/10 px-3 py-2 text-xs font-black uppercase tracking-[0.22em] text-[#f4c430] backdrop-blur"
            >
              <Sparkles size={15} />
              Ethiopia&apos;s creative marketplace
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08 }}
              className="max-w-5xl text-6xl font-black leading-[0.9] tracking-tight text-white sm:text-7xl lg:text-9xl"
            >
              Ethio List
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16 }}
              className="mt-8 max-w-2xl text-lg leading-8 text-[#fff6d8] md:text-xl"
            >
              A scroll-driven way to discover homes, land, and vehicles across Ethiopia with stronger filters and cleaner signals.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24 }}
              className="mt-10 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/listings"
                className="group inline-flex items-center justify-center gap-3 bg-[#f4c430] px-6 py-4 text-sm font-black uppercase tracking-[0.16em] text-[#10251c] transition hover:bg-white"
              >
                Explore listings
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center justify-center gap-3 border border-white/30 bg-white/10 px-6 py-4 text-sm font-black uppercase tracking-[0.16em] text-white backdrop-blur transition hover:bg-white hover:text-[#10251c]"
              >
                <Search size={18} />
                Use filters
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          style={{ y: panelY }}
          className="absolute bottom-16 right-6 z-20 hidden w-[30rem] border border-white/20 bg-[#fff8e7]/92 p-5 shadow-2xl backdrop-blur-xl lg:block"
        >
          <div className="flex items-center justify-between border-b border-[#e7dcb8] pb-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#b22234]">Live lanes</p>
              <h2 className="mt-1 text-2xl font-black">Browse by intent</h2>
            </div>
            <Compass className="text-[#073b2d]" size={28} />
          </div>
          <div className="mt-4 space-y-3">
            {categories.map((category, index) => (
              <Link
                key={category.title}
                href="/listings"
                className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 bg-white p-4 transition hover:-translate-x-2 hover:shadow-lg"
              >
                <div className={`flex h-12 w-12 items-center justify-center text-white ${category.color}`}>
                  <category.icon size={22} />
                </div>
                <div>
                  <div className="text-xs font-black uppercase tracking-[0.16em] text-zinc-400">0{index + 1}</div>
                  <h3 className="text-xl font-black">{category.title}</h3>
                  <p className="text-sm text-zinc-600">{category.detail}</p>
                </div>
                <ArrowRight className="text-zinc-400 transition group-hover:translate-x-1 group-hover:text-[#073b2d]" size={20} />
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="relative px-6 py-20 md:px-12 lg:py-28">
        <div className="absolute left-0 top-10 hidden h-40 w-2/5 bg-[#0b6b4f] lg:block" />
        <div className="relative mx-auto grid max-w-screen-2xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="inline-flex items-center gap-2 bg-[#073b2d] px-3 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
              <Compass size={15} />
              Parallax discovery
            </div>
            <h2 className="mt-6 max-w-lg text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
              Scroll through the market like a map.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-zinc-600">
              The homepage now behaves more like an immersive discovery surface, with layered images, sticky context, and motion-driven panels.
            </p>
          </div>

          <div className="space-y-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
                className="grid min-h-72 gap-6 bg-white p-6 shadow-xl md:grid-cols-[10rem_1fr]"
              >
                <div className={`${category.color} flex items-center justify-center text-white`}>
                  <category.icon size={56} strokeWidth={1.6} />
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-[#b22234]">Asset lane</p>
                  <h3 className="mt-2 text-4xl font-black tracking-tight">{category.title}</h3>
                  <p className="mt-4 max-w-lg text-zinc-600">{category.detail}</p>
                  <Link href="/listings" className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-black uppercase tracking-[0.16em] text-[#073b2d]">
                    Filter {category.title}
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-[#073b2d] px-6 py-20 text-white md:px-12 lg:py-28">
        <div className="absolute inset-0 opacity-20">
          <Image src={exclusivityImage} alt="Ethio List advisory" fill className="object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="absolute inset-0 bg-[#073b2d]/82" />
        <div className="relative mx-auto grid max-w-screen-2xl gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#b22234] px-3 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
              <ShieldCheck size={15} />
              Built for decisions
            </div>
            <h2 className="mt-6 max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
              Less guessing. More signal.
            </h2>
          </div>
          <div className="grid gap-4">
            {trustSteps.map((step) => (
              <div key={step.title} className="grid grid-cols-[3.5rem_1fr] gap-4 border border-white/15 bg-white/10 p-5 backdrop-blur">
                <div className="flex h-14 w-14 items-center justify-center bg-[#f4c430] text-[#10251c]">
                  <step.icon size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black">{step.title}</h3>
                  <p className="mt-2 leading-7 text-[#fff6d8]">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 md:px-12 lg:py-28">
        <div className="mx-auto max-w-screen-2xl">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#073b2d] px-3 py-2 text-xs font-black uppercase tracking-[0.2em] text-white">
                <Building2 size={15} />
                Latest arrivals
              </div>
              <h2 className="mt-5 text-4xl font-black tracking-tight md:text-6xl">Fresh from the board.</h2>
            </div>
            <Link href="/listings" className="group inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.16em] text-[#073b2d]">
              Open filtered marketplace
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((item, i) => {
                const listingId = item.id.toString();

                return (
                  <motion.article
                    key={listingId}
                    initial={{ opacity: 0, y: 34 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="group relative bg-white shadow-xl transition hover:-translate-y-2"
                  >
                    <Link href={`/listings/${listingId}`} className="absolute inset-0 z-0" aria-label={`View ${item.title}`} />
                    <div className="relative h-80 overflow-hidden bg-zinc-200">
                      <div className="absolute left-4 top-4 z-10 bg-white px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#10251c]">
                        {item.type || "Asset"}
                      </div>
                      <button
                        onClick={(e) => toggleFavorite(e, listingId)}
                        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center bg-white text-zinc-800 transition hover:bg-[#f4c430]"
                        aria-label={favorites.includes(listingId) ? "Remove from favorites" : "Save listing"}
                      >
                        <Bookmark size={18} className={favorites.includes(listingId) ? "fill-[#073b2d] text-[#073b2d]" : ""} />
                      </button>
                      {item.images && item.images.length > 0 ? (
                        <Image src={item.images[0]} alt={item.title} fill className="object-cover transition duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-bold uppercase tracking-[0.16em] text-zinc-400">No image</div>
                      )}
                    </div>
                    <div className="relative z-10 p-5">
                      <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#0b6b4f]">
                        <MapPin size={14} />
                        {item.location || "Location on request"}
                      </div>
                      <h3 className="text-2xl font-black leading-tight tracking-tight">{item.title}</h3>
                      <p className="mt-3 min-h-12 text-sm leading-6 text-zinc-600">
                        {item.specs && item.specs.length > 0 ? item.specs[0].value : "Contact for details"}
                      </p>
                      <div className="mt-6 flex items-end justify-between border-t border-[#e7dcb8] pt-5">
                        <div>
                          <div className="text-xs font-black uppercase tracking-[0.16em] text-zinc-400">Asking price</div>
                          <div className="mt-1 text-2xl font-black tracking-tight">{item.price || "Inquire"}</div>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center bg-[#073b2d] text-white transition group-hover:bg-[#f4c430] group-hover:text-[#10251c]">
                          <ArrowRight size={19} />
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="border border-dashed border-[#e7dcb8] bg-white p-10 text-center">
              <p className="text-lg font-black">New listings are being prepared.</p>
              <p className="mt-2 text-zinc-600">Check the marketplace for the current collection.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
