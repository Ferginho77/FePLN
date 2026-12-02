
import JSZip from "jszip";

function getDirectChildren(element, names) {
  return Array.from(element.children).filter((child) =>
    names.includes(child.localName)
  );
}

function getFirstChildText(element, tagName) {
  const child = Array.from(element.children).find(
    (item) => item.localName === tagName
  );

  return child?.textContent?.trim() || "";
}

function parseCoordinateText(text) {
  return (text || "")
    .trim()
    .split(/\s+/)
    .map((item) => {
      const values = item.split(",").map(Number);
      const longitude = values[0];
      const latitude = values[1];
      const altitude = values[2] ?? 0;

      if (
        !Number.isFinite(longitude) ||
        !Number.isFinite(latitude)
      ) {
        return null;
      }

      return [longitude, latitude, altitude];
    })
    .filter(Boolean);
}

function getCoordinates(element) {
  const coordinateElement = Array.from(
    element.getElementsByTagName("*")
  ).find((item) => item.localName === "coordinates");

  return parseCoordinateText(coordinateElement?.textContent);
}

function parseGeometry(element, placemarkName, idPrefix) {
  const type = element.localName;

  if (type === "MultiGeometry") {
    return getDirectChildren(element, [
      "Point",
      "LineString",
      "Polygon",
      "MultiGeometry",
    ]).flatMap((child, index) =>
      parseGeometry(
        child,
        placemarkName,
        `${idPrefix}-${index + 1}`
      )
    );
  }

  if (type === "Point") {
    const coordinates = getCoordinates(element);

    if (!coordinates.length) return [];

    return [{
      id: idPrefix,
      name: placemarkName,
      type: "Point",
      coordinates: coordinates[0],
    }];
  }

  if (type === "LineString") {
    const coordinates = getCoordinates(element);

    if (coordinates.length < 2) return [];

    return [{
      id: idPrefix,
      name: placemarkName,
      type: "LineString",
      coordinates,
    }];
  }

  if (type === "Polygon") {
    const rings = Array.from(
      element.getElementsByTagName("*")
    )
      .filter((item) => item.localName === "LinearRing")
      .map(getCoordinates)
      .filter((ring) => ring.length >= 3);

    if (!rings.length) return [];

    return [{
      id: idPrefix,
      name: placemarkName,
      type: "Polygon",
      coordinates: rings,
    }];
  }

  return [];
}

function readPlacemark(placemark, placemarkIndex) {
  const name =
    getFirstChildText(placemark, "name") ||
    `Objek ${placemarkIndex + 1}`;

  const description = getFirstChildText(
    placemark,
    "description"
  );

  const geometryElements = getDirectChildren(placemark, [
    "Point",
    "LineString",
    "Polygon",
    "MultiGeometry",
  ]);

  const features = geometryElements.flatMap(
    (geometry, geometryIndex) =>
      parseGeometry(
        geometry,
        name,
        `kmz-${placemarkIndex}-${geometryIndex}`
      )
  );

  return features.map((feature) => ({
    ...feature,
    description,
  }));
}

export async function parseKmz(file) {
  if (!file) {
    throw new Error("Silakan pilih file KMZ terlebih dahulu.");
  }

  if (!file.name.toLowerCase().endsWith(".kmz")) {
    throw new Error("Format file tidak sesuai. Gunakan file KMZ.");
  }

  let zip;

  try {
    zip = await JSZip.loadAsync(file);
  } catch {
    throw new Error("File KMZ tidak valid atau tidak dapat dibuka.");
  }

  const kmlFiles = Object.values(zip.files).filter(
    (entry) =>
      !entry.dir &&
      entry.name.toLowerCase().endsWith(".kml")
  );

  if (!kmlFiles.length) {
    throw new Error("Dokumen KML tidak ditemukan di dalam KMZ.");
  }

  const preferredKml =
    kmlFiles.find((entry) => entry.name.toLowerCase() === "doc.kml") ||
    kmlFiles[0];

  const kmlText = await preferredKml.async("text");

  const xml = new DOMParser().parseFromString(
    kmlText,
    "application/xml"
  );

  if (xml.getElementsByTagName("parsererror").length) {
    throw new Error("Struktur KML di dalam KMZ tidak dapat dibaca.");
  }

  const placemarks = Array.from(
    xml.getElementsByTagName("*")
  ).filter((element) => element.localName === "Placemark");

  const features = placemarks.flatMap(readPlacemark);

  if (!features.length) {
    throw new Error(
      "Tidak ditemukan geometri titik, garis, atau area pada KMZ."
    );
  }

  return {
    fileName: file.name,
    features,
    summary: {
      points: features.filter((item) => item.type === "Point").length,
      lines: features.filter((item) => item.type === "LineString").length,
      polygons: features.filter((item) => item.type === "Polygon").length,
      total: features.length,
    },
  };
}
