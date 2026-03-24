
function getBaseId(id: string) {
    const parts = id.split("-")
    if (parts.length > 1 && !isNaN(Number(parts[parts.length - 1]))) {
        parts.pop()
        return parts.join("-")
    }
    return id
}

function runDebug() {
    // 1. Setup Dates
    // Mock "Today" or Current View Date as Dec 18 (Thursday) -> Week is Dec 15-21
    const currentDate = new Date("2025-12-18T12:00:00") // Middle of week

    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(currentDate.getDate() - ((currentDate.getDay() + 6) % 7))
    startOfWeek.setHours(0, 0, 0, 0) // Should be Dec 15 00:00

    console.log("Week Start:", startOfWeek.toString())

    const weekDates = []
    for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek)
        d.setDate(startOfWeek.getDate() + i)
        weekDates.push(d)
    }

    const weekStart = weekDates[0]
    const weekEnd = weekDates[6]
    weekEnd.setHours(23, 59, 59, 999)

    console.log("Filter Range:", weekStart.toString(), " -> ", weekEnd.toString())

    // 2. Mock Items
    const items = [
        { id: "evt-monday", title: "Nechty", date: new Date("2025-12-15T12:00:00") }, // Monday Noon
        { id: "evt-tuesday", title: "Teri", date: new Date("2025-12-16T15:00:00") }, // Tuesday 15:00
        { id: "evt-monday-early", title: "Rano", date: new Date("2025-12-15T08:00:00") }, // Monday 08:00
    ]

    // 3. Filter
    const relevantItems = items.filter(item => {
        const d = new Date(item.date)
        const inRange = d.getTime() >= weekStart.getTime() && d.getTime() <= weekEnd.getTime()
        console.log(`Item ${item.title} (${d.toISOString()}) in range? ${inRange} (Ts: ${d.getTime()} vs ${weekStart.getTime()})`)
        return inRange
    })

    // 4. Group & Sort indices
    const groups = new Map()
    relevantItems.forEach(item => {
        const baseId = getBaseId(item.id)
        if (!groups.has(baseId)) groups.set(baseId, [])
        groups.get(baseId).push(item)
    })

    const eventsToSort = Array.from(groups.values()).map((groupItems: any[]) => {
        const dayIndices = groupItems.map((item: any) => {
            const itemDate = new Date(item.date)
            itemDate.setHours(0, 0, 0, 0)

            const anchor = new Date(weekStart)
            anchor.setHours(0, 0, 0, 0)

            const rawDiff = (itemDate.getTime() - anchor.getTime()) / (1000 * 3600 * 24)
            const diff = Math.round(rawDiff)
            console.log(`Diff for ${item.title}: Raw ${rawDiff} -> Round ${diff}`)
            return diff
        })
        const startIdx = Math.min(...dayIndices)
        return { title: groupItems[0].title, startIdx }
    })

    console.log("Results:", eventsToSort)
}

runDebug()
