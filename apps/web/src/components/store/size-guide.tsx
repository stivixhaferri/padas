import type { Messages } from "@/i18n/messages/en";
import { useI18n } from "@/i18n/provider";

import { Drawer } from "./drawer";

const getCharts = ({ common, sizeGuide: g }: Messages) => [
  {
    title: g.universal,
    head: [common.size, g.chest, g.waist, g.hips],
    rows: [
      ["S", "92–96", "72–76", "92–96"],
      ["M", "98–102", "78–82", "98–102"],
      ["L", "104–108", "84–88", "104–108"],
    ],
  },
  {
    title: g.jacket,
    head: [common.size, g.chest, g.length, g.sleeve],
    rows: [
      ["S", "96–100", "66–68", "61–63"],
      ["M", "102–106", "69–71", "63–65"],
      ["L", "108–112", "72–74", "65–67"],
    ],
  },
  {
    title: g.hoodie,
    head: [common.size, g.chest, g.length, g.sleeve],
    rows: [
      ["S", "92–96", "66–68", "61–63"],
      ["M", "98–102", "69–71", "63–65"],
      ["L", "104–108", "72–74", "65–67"],
    ],
  },
  {
    title: g.pants,
    head: [common.size, g.waist, g.hips, g.length],
    rows: [
      ["S", "72–76", "92–96", "100–102"],
      ["M", "78–82", "98–102", "102–104"],
      ["L", "84–88", "104–108", "104–106"],
    ],
  },
];

export function SizeGuide({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useI18n();
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={t.sizeGuide.title} width={470}>
      <div className="space-y-8 p-4 tab:p-5">
        {getCharts(t).map((chart) => (
          <section key={chart.title}>
            <h3 className="mb-3 text-lg leading-[1.2] tracking-[-0.02em]">{chart.title}</h3>
            <div className="overflow-hidden rounded-lg border border-[#dbdbdb]">
              <table className="w-full table-fixed text-left font-gs text-[13px] tab:text-sm">
                <thead className="bg-[#dbdbdb]">
                  <tr>
                    {chart.head.map((h) => (
                      <th key={h} scope="col" className="px-2.5 py-2.5 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row) => (
                    <tr key={row[0]} className="border-t border-[#dbdbdb] first:border-t-0">
                      {row.map((cell, i) => (
                        <td key={i} className="border-l border-[#dbdbdb] px-2.5 py-2.5 first:border-l-0">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </Drawer>
  );
}
