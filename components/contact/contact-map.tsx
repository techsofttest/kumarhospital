"use client";

const MAP_LOCATIONS = [
  {
    name: "Kumar International Specialty Centres for Back And Neck Pain",
    embedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3929.343658968822!2d76.3101715!3d9.988444999999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b080d25eaaaaaab%3A0x77ab61d64ea07600!2sKumar%20International%20Specialty%20Centres%20for%20Back%20And%20Neck%20Pain!5e0!3m2!1sen!2sin!4v1798009157303!5m2!1sen!2sin",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Kumar+International+Specialty+Centres+for+Back+And+Neck+Pain",
  },
  {
    name: "Kumar Hospital for Pain & Neurocare",
    embedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3929.343364259377!2d76.3081388!3d9.9884694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b080daaf35f2941%3A0xb0574fce6171d514!2sKumar%20Hospital%20for%20Pain%20%26%20Neurocare!5e0!3m2!1sen!2sin!4v1798009261551!5m2!1sen!2sin",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Kumar+Hospital+for+Pain+%26+Neurocare",
  },
];

export function ContactMap() {
  return (
    <div className="mt-16 grid grid-cols-1 gap-6 sm:mt-20 lg:grid-cols-2">
      {MAP_LOCATIONS.map((loc) => (
        <div
          key={loc.name}
          className="overflow-hidden rounded-[28px] border border-gray-200/90 bg-gray-100 shadow-xs"
        >
          <div className="flex flex-col gap-3 border-b border-gray-200/80 bg-[#F4F5F7] p-6 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-base font-semibold text-[#061627]">
              {loc.name}
            </h3>

            <a
              href={loc.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#CD9E57] hover:underline"
            >
              <span>Open in Google Maps App</span>
              &rarr;
            </a>
          </div>

          <div className="relative h-[380px] w-full">
            <iframe
              title={loc.name}
              src={loc.embedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
