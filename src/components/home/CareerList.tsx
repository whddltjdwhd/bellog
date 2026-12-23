import { CAREERS } from "@/constants/home";

export default function CareerList() {
  return (
    <ul
      aria-label="커리어"
      className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 rounded-2xl bg-panel px-4 pt-2.5 pb-3 text-[15px] leading-[1.6] min-[561px]:mt-4 min-[561px]:grid-cols-[1fr_1fr_auto] min-[561px]:gap-x-[18px] min-[561px]:gap-y-1 min-[561px]:px-[18px] min-[561px]:py-3 wide:col-span-full wide:grid-cols-subgrid wide:gap-x-6 wide:py-3.5"
    >
      {CAREERS.map(({ company, role, period }) => (
        <li
          key={company}
          className="group contents wide:col-span-full wide:grid wide:grid-cols-subgrid"
        >
          <b className="font-bold tracking-[-0.02em] wide:col-span-2">
            {company}
          </b>
          <span className="text-right text-panel-foreground min-[561px]:text-left wide:col-start-3 wide:col-end-[-1] wide:row-start-1">
            {role}
          </span>
          <span className="col-span-full text-sm leading-[1.4] text-panel-foreground tabular-nums group-not-last:mb-2 min-[561px]:col-span-1 min-[561px]:mb-0! min-[561px]:text-[15px] min-[561px]:leading-[1.6] wide:col-start-3 wide:col-end-[-1] wide:row-start-1 wide:justify-self-end">
            {period}
          </span>
        </li>
      ))}
    </ul>
  );
}
