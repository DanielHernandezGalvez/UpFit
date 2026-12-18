import { APP_NAME } from "@/lib/app-name"
export function Brand() {
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-[23px] leading-tight font-black tracking-[-1px] italic">
      <svg aria-hidden="true" width="26" height="17" viewBox="0 0 26 17" fill="#ffcf02">
        <path d="M6 0h8L8 17H0zM17 0h9l-6 17h-9z" />
      </svg>
      {APP_NAME}
    </span>
  )
}
