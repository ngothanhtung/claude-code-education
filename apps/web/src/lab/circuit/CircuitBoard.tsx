'use client';

import { type KeyboardEvent, type PointerEvent, useRef } from 'react';
import { componentTypeOf } from '@simbook/sim-core';
import { flowPeriod, GRID, H, middle, type Point, routeAll, W } from './layout';
import { CircuitSymbol, nameOf, valueOf } from './symbols';
import type { Circuit, Target } from './useCircuit';

/** Sơ đồ mạch điện 2D theo kí hiệu SGK, dùng được cả bằng bàn phím */
export default function CircuitBoard({ circuit }: { circuit: Circuit }) {
  const { definition, model, components, connections, result, layout, terminals, terminalAt, failed, selected, pending, onTerminalKey } = circuit;
  const svg = useRef<SVGSVGElement>(null);
  const routes = routeAll(connections, terminals, layout);

  const pointOf = (e: PointerEvent): Point => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };
  const press = (e: PointerEvent, target: Target | null) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (circuit.press(target, pointOf(e))) svg.current!.setPointerCapture(e.pointerId);
  };
  const onKey = (e: KeyboardEvent, id: string) => {
    circuit.onItemKey(e, id);
    // Phần tử vừa bỏ mang theo focus; đưa focus về bàn để phím tắt còn tác dụng
    if (e.key === 'Delete' || e.key === 'Backspace') svg.current?.focus();
  };

  return (
    <div className="bench-scroll">
      <svg ref={svg} className="bench" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={definition.title} tabIndex={-1}
        onPointerDown={(e) => press(e, null)} onPointerMove={(e) => circuit.drag(pointOf(e))}
        onPointerUp={(e) => circuit.release(pointOf(e))} onPointerCancel={circuit.cancel}>
        <defs>
          <pattern id="bench-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <path d={`M${GRID} 0H0V${GRID}`} />
          </pattern>
        </defs>
        <rect className="bench-paper" width={W} height={H} fill="url(#bench-grid)" />

        {connections.map(({ id, from, to }) => {
          const [a, b] = [terminalAt(from), terminalAt(to)];
          const points = routes.get(id)!;
          const d = `M${points.map((p) => `${p.x} ${p.y}`).join('L')}`;
          const current = result.connections[id]?.I ?? 0;
          const m = middle(points);
          return (
            <g key={id} className={`wire${id === selected ? ' is-selected' : ''}`} role="button" tabIndex={0}
              aria-label={`Dây nối ${a.label} với ${b.label}`} aria-pressed={id === selected}
              onFocus={() => circuit.select(id)} onKeyDown={(e) => onKey(e, id)}
              onPointerDown={(e) => press(e, { kind: 'wire', id })}>
              <path className="wire-hit" d={d} />
              <path className="wire-line" d={d} />
              {current !== 0 && (
                <>
                  <path className="wire-flow" d={d}
                    style={{ animationDuration: `${flowPeriod(current)}s`, animationDirection: current > 0 ? 'normal' : 'reverse' }} />
                  <path className="wire-arrow" d="M-6 -6L6 0L-6 6Z" transform={`translate(${m.x} ${m.y}) rotate(${m.angle + (current > 0 ? 0 : 180)})`} />
                </>
              )}
            </g>
          );
        })}

        {components.map((c) => {
          const outputs = result.components[c.id];
          const value = valueOf(c, outputs);
          return (
            <g key={c.id} className={`part${c.id === selected ? ' is-selected' : ''}${failed.has(c.id) ? ' is-failed' : ''}`}
              transform={`translate(${layout[c.id].x} ${layout[c.id].y})`} role="button" tabIndex={0}
              aria-label={`${componentTypeOf(model, c.type).label} ${nameOf(c.id)}, ${value}`} aria-pressed={c.id === selected}
              onFocus={() => circuit.select(c.id)} onKeyDown={(e) => onKey(e, c.id)} onPointerDown={(e) => press(e, { kind: 'component', id: c.id })}>
              <rect className="part-box" x={-34} y={-24} width={68} height={48} rx={8} />
              <CircuitSymbol component={c} outputs={outputs} />
              <text className="part-label" y={-30}><tspan className="part-name">{nameOf(c.id)}</tspan> {value}</text>
            </g>
          );
        })}

        {pending && <path className="wire-draft" d={`M${terminalAt(pending.from).x} ${terminalAt(pending.from).y}L${pending.at.x} ${pending.at.y}`} />}

        {terminals.map((t) => (
          <g key={t.end} className={`terminal${t.end === pending?.from ? ' is-active' : ''}`} transform={`translate(${t.x} ${t.y})`}
            role="button" tabIndex={0} aria-label={`Nối dây từ ${t.label}`} onKeyDown={(e) => onTerminalKey(e, t.end)}
            onPointerDown={(e) => press(e, { kind: 'terminal', id: t.end })}>
            <circle className="terminal-hit" r={16} />
            <circle className="terminal-dot" r={5.5} />
          </g>
        ))}
      </svg>
    </div>
  );
}
