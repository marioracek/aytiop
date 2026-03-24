// Map Google Calendar color IDs to Tailwind classes using exact Hex codes.
// 1: Lavender  (#7986cb)
// 2: Sage      (#33b679)
// 3: Grape     (#8e24aa)
// 4: Flamingo  (#e67c73)
// 5: Banana    (#f6bf26) -> Dark text
// 6: Tangerine (#f4511e)
// 7: Peacock   (#039be5)
// 8: Graphite  (#616161)
// 9: Blueberry (#3f51b5)
// 10: Basil    (#0b8043)
// 11: Tomato   (#d50000)

export const GOOGLE_EVENT_HEX: Record<string, string> = {
    "1": "#7986cb", // Lavender
    "2": "#33b679", // Sage
    "3": "#8e24aa", // Grape
    "4": "#e67c73", // Flamingo
    "5": "#f6bf26", // Banana
    "6": "#f4511e", // Tangerine
    "7": "#039be5", // Peacock
    "8": "#616161", // Graphite
    "9": "#3f51b5", // Blueberry
    "10": "#0b8043", // Basil
    "11": "#d50000", // Tomato
}

export const GOOGLE_EVENT_COLORS: Record<string, string> = {
    "1": "bg-[#7986cb] text-white border-[#7986cb]",
    "2": "bg-[#33b679] text-white border-[#33b679]",
    "3": "bg-[#8e24aa] text-white border-[#8e24aa]",
    "4": "bg-[#e67c73] text-white border-[#e67c73]",
    "5": "bg-[#f6bf26] text-slate-800 border-[#f6bf26]",
    "6": "bg-[#f4511e] text-white border-[#f4511e]",
    "7": "bg-[#039be5] text-white border-[#039be5]",
    "8": "bg-[#616161] text-white border-[#616161]",
    "9": "bg-[#3f51b5] text-white border-[#3f51b5]",
    "10": "bg-[#0b8043] text-white border-[#0b8043]",
    "11": "bg-[#d50000] text-white border-[#d50000]",
}

export function getGoogleColorClasses(colorId: string | undefined): string {
    if (!colorId || !GOOGLE_EVENT_COLORS[colorId]) {
        // User requested default to be Sage (#33b679) based on screenshot.
        return "bg-[#33b679] text-white border-[#33b679]"
    }
    return GOOGLE_EVENT_COLORS[colorId]
}

export function getGoogleColorHex(colorId: string | undefined): string {
    if (!colorId || !GOOGLE_EVENT_HEX[colorId]) {
        // Default Sage
        return GOOGLE_EVENT_HEX["2"]
    }
    return GOOGLE_EVENT_HEX[colorId]
}
