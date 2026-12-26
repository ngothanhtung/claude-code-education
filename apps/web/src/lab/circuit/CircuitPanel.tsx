import { componentTypeOf } from '@simbook/sim-core';
import { RangeField, Readout } from '@/components/Controls';
import { fmtG } from '@/lib/format';
import { nameOf } from './symbols';
import { type Circuit, MAX_COMPONENTS } from './useCircuit';

/** Khay linh kiện, hoàn tác và bảng chỉnh linh kiện hoặc dây đang chọn */
export default function CircuitPanel({ circuit }: { circuit: Circuit }) {
  const { definition, model, components, connections, result, selected, error, toggle, remove } = circuit;
  const component = components.find((c) => c.id === selected);
  const type = component && componentTypeOf(model, component.type);
  const wire = connections.find((c) => c.id === selected);

  return (
    <section className="control-panel" aria-labelledby="lab-controls">
      <h2 id="lab-controls">Linh kiện</h2>
      <div className="bench-palette">
        {definition.palette.map((id) => (
          <button key={id} className="btn btn-secondary" type="button" disabled={components.length >= MAX_COMPONENTS} onClick={() => circuit.add(id)}>
            + {componentTypeOf(model, id).label}
          </button>
        ))}
      </div>
      {components.length >= MAX_COMPONENTS && <p className="lab-status">Bàn đã đủ {MAX_COMPONENTS} linh kiện.</p>}
      <div className="lab-tools">
        <button className="btn btn-secondary" type="button" disabled={!circuit.canUndo} onClick={circuit.undo}>Hoàn tác</button>
        <button className="btn btn-secondary" type="button" disabled={!circuit.canRedo} onClick={circuit.redo}>Làm lại</button>
        <button className="btn btn-secondary" type="button" onClick={circuit.restart}>Về ban đầu</button>
      </div>

      {component && type && (
        <div className="bench-inspector">
          <h3>{type.label} {nameOf(component.id)}</h3>
          {component.type === 'switch' ? (
            <button className="btn btn-secondary" type="button" onClick={() => toggle(component)}>
              {component.parameters.closed >= 0.5 ? 'Mở khóa' : 'Đóng khóa'}
            </button>
          ) : type.parameters.length > 0 && (
            <div className="fields">
              {type.parameters.map((s) => (
                <RangeField key={`${component.id}-${s.id}`} id={`bench-${component.id}-${s.id}`} label={s.label} tone="t" min={s.min} max={s.max} step={s.step}
                  value={component.parameters[s.id]} display={`${fmtG(component.parameters[s.id])} ${s.unit}`}
                  onChange={(v) => circuit.setParameter(component.id, s.id, v)} />
              ))}
            </div>
          )}
          {result.components[component.id] && (
            <Readout items={type.outputs.map((o) => ({ label: o.label, value: `${fmtG(result.components[component.id][o.id])} ${o.unit}` }))} />
          )}
          <button className="btn btn-secondary" type="button" onClick={() => remove(component.id)}>Bỏ linh kiện này</button>
        </div>
      )}
      {wire && (
        <div className="bench-inspector">
          <h3>Dây nối</h3>
          {result.connections[wire.id] && (
            <Readout items={[{ label: 'Cường độ dòng điện', value: `${fmtG(Math.abs(result.connections[wire.id].I))} A` }]} />
          )}
          <button className="btn btn-secondary" type="button" onClick={() => remove(wire.id)}>Bỏ dây này</button>
        </div>
      )}
      {!component && !wire && (
        <p className="lab-status">Kéo từ đầu nối này sang đầu nối kia để nối dây. Chọn một linh kiện để chỉnh số liệu hoặc bỏ đi.</p>
      )}
      {error && <p className="notice" role="alert">{error}</p>}
    </section>
  );
}
