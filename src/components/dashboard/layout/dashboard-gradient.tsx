const GLOW_STOPS = "from-[#fffbe5]/0 via-[#15e3e3]/6 via-[35.5%] to-highlight/48 to-[80.5%]";
const GLOW_CORE = "absolute bg-linear-to-b/srgb from-white/0 to-[#a8f0f8]/60";

export function DashboardGradient() {
  return (
    <>
      <div className={`absolute -top-[128px] -left-[131px] -z-1 h-[245px] w-[211px] bg-linear-to-t/srgb blur-[26px] ${GLOW_STOPS}`}>
        <div className={`left-[55px] h-[167px] w-[101px] blur-[26px] ${GLOW_CORE}`} />
      </div>
      <div className={`absolute -right-[440px] -bottom-[560px] h-[951px] w-[820px] -rotate-90 rounded-[951px] bg-linear-to-b/srgb blur-[100px] ${GLOW_STOPS}`}>
        <div className={`h-[648px] w-[394px] blur-[100px] ${GLOW_CORE}`} />
      </div>
      <div className="absolute -z-1 h-full w-full bg-[url(/assets/background/grain-bg.svg)]" />
    </>
  );
}
