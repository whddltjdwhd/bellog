import CareerList from "@/components/home/CareerList";
import GithubLink from "@/components/home/GithubLink";
import RotatingHeadline from "@/components/home/RotatingHeadline";
import VelogLink from "@/components/home/VelogLink";

export default function Hero() {
  return (
    <section className="page-inset relative flex h-svh max-h-[1100px] min-h-[740px] w-full flex-col justify-between pt-[72px] pb-10 min-[561px]:min-h-[900px] wide:min-h-[620px] wide:pb-14">
      <RotatingHeadline />
      <div className="relative mt-[22px] flex flex-col gap-5 wide:page-grid wide:mt-0 wide:items-end wide:gap-y-0">
        <div
          data-halftone-quiet
          className="wide:col-span-7 wide:grid wide:grid-cols-subgrid min-[1100px]:col-span-6 min-[1400px]:col-span-5 wide:*:col-span-full"
        >
          <p className="text-[25px] leading-tight font-extrabold tracking-[-0.045em] min-[561px]:text-[28px]">
            이성종
          </p>
          <p className="text-lg leading-normal font-semibold tracking-[-0.02em]">
            Product Engineer
          </p>
          <p className="leading-[1.6] text-muted-foreground">
            기술과 경험을 기록합니다.
          </p>
          <CareerList />
        </div>
        <div
          data-halftone-quiet
          className="flex gap-6 wide:col-start-9 wide:col-end-[-1]"
        >
          <GithubLink />
          <VelogLink />
        </div>
      </div>
    </section>
  );
}
