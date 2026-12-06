import { notFound } from "next/navigation";
import { getSeriesList, getSeriesPage } from "@/lib/posts";
import { renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  getSeriesList().map((series) => ({ slug: series.slug }));

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) => {
  const { slug } = await params;
  const series = getSeriesPage(slug);
  if (!series) notFound();

  return renderOg({
    title: series.title,
    site: "comstering.github.io",
    meta: [`series ${series.label}`, `${series.count}편`, series.lastDate],
  });
};
