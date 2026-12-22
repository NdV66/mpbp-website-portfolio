import type { ComponentPropsWithoutRef } from 'react';
import { classNames } from '@lib/classNames';
import {
  SERVICE_AREA_BORDERS,
  SERVICE_AREA_HEIGHT,
  SERVICE_AREA_OUTLINES,
  SERVICE_AREA_PLACES,
  SERVICE_AREA_THAMES,
  SERVICE_AREA_VIEW_BOX,
  SERVICE_AREA_WIDTH,
  type ServiceArea,
  type ServicePlace,
} from './outlines';
import styles from './ServiceAreaMap.module.css';

export interface ServiceAreaMapProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** Accessible name of the whole map. It should list the counties, e.g. "Map of Berkshire and Oxfordshire". */
  label: string;
  /** Display name of each county, written on the map. */
  names: Record<ServiceArea, string>;
  /** Display name of the marked places: our showroom and workshop, and two towns for orientation. */
  places: Record<ServicePlace, string>;
}

const AREAS = Object.keys(SERVICE_AREA_OUTLINES) as ServiceArea[];
const PLACES = Object.keys(SERVICE_AREA_PLACES) as ServicePlace[];

const percent = (value: number) => `${String(value)}%`;

/**
 * Static map of the area we cover: the counties we serve with the borders of their neighbours, the Thames and a mark where our showroom and workshop are. Everything is inline SVG with the names
 * as HTML text on top: no tiles, no third-party request, no cookies. The drawing is hidden from
 * assistive technology because `label` already says where we work. Its height comes from
 * `--map-block-size` (default 15rem), which the section sets; the drawing keeps its proportions.
 */
export function ServiceAreaMap({ label, names, places, className, ...rest }: ServiceAreaMapProps) {
  return (
    <div className={classNames(styles.map, className)} role="img" aria-label={label} {...rest}>
      <div className={styles.canvas}>
        <svg
          className={styles.svg}
          viewBox={SERVICE_AREA_VIEW_BOX}
          focusable="false"
          aria-hidden="true"
        >
          <path className={styles.borders} d={SERVICE_AREA_BORDERS} />
          {AREAS.map((area) => (
            <path key={area} className={styles[area]} d={SERVICE_AREA_OUTLINES[area].d} />
          ))}
          <path className={styles.thames} d={SERVICE_AREA_THAMES} />
          {PLACES.map((place) => (
            <circle
              key={place}
              className={place === 'base' ? styles.base : styles.town}
              cx={(SERVICE_AREA_PLACES[place].x / 100) * SERVICE_AREA_WIDTH}
              cy={(SERVICE_AREA_PLACES[place].y / 100) * SERVICE_AREA_HEIGHT}
              r={place === 'base' ? 6 : 3}
            />
          ))}
        </svg>
        {AREAS.map((area) => (
          <span
            key={area}
            className={styles.county}
            data-area={area}
            aria-hidden="true"
            style={{
              left: percent(SERVICE_AREA_OUTLINES[area].labelAt.x),
              top: percent(SERVICE_AREA_OUTLINES[area].labelAt.y),
            }}
          >
            {names[area]}
          </span>
        ))}
        {PLACES.map((place) => (
          <span
            key={place}
            className={place === 'base' ? styles.baseName : styles.townName}
            aria-hidden="true"
            style={{
              left: percent(SERVICE_AREA_PLACES[place].x),
              top: percent(SERVICE_AREA_PLACES[place].y),
            }}
          >
            {places[place]}
          </span>
        ))}
      </div>
    </div>
  );
}
