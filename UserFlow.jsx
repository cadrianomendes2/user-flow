import React from "react";
import { createRoot } from "react-dom/client";
import Rete, { NodeEditor } from "rete";
import { useRete, ReactPlugin, Presets } from "rete-react-plugin";
import { AreaPlugin } from "rete-area-plugin";

export default function UserFlow() {
  const [ref] = useRete(async (container) => {
    console.log("Inicializando editor Rete no container", container);
    const editor = new NodeEditor("userflow@0.1.0");

    // Area plugin must be instantiated with the container
    const areaPlugin = new AreaPlugin(container);
    editor.use(areaPlugin);

    const reactPlugin = new ReactPlugin({ createRoot });
    editor.use(reactPlugin);

    // Attach classic renderer preset for ReactPlugin
    try {
      if (reactPlugin && reactPlugin.presets && Presets && Presets.classic) {
        reactPlugin.presets.push(Presets.classic.setup());
      }
    } catch (e) {
      console.warn("Não foi possível anexar preset classic:", e);
    }

    // Socket
    const socket = new Rete.Socket("flow");

    // Component (simplificado: sem controles para render básico)
    class PageComponent extends Rete.Component {
      constructor() {
        super("Página");
      }
      builder(node) {
        node.addOutput(new Rete.Output("next", "Próxima", socket));
      }
      worker() {}
    }

    const page = new PageComponent();
    editor.register(page);

    const n1 = await page.createNode({ title: "Home" });
    n1.position = [80, 200];
    editor.addNode(n1);

    const n2 = await page.createNode({ title: "Checkout" });
    n2.position = [400, 200];
    editor.addNode(n2);

    editor.connect(n1.outputs.get("next"), n2.inputs.get("next"));
      // Forçar atualização visual
      try {
        if (areaPlugin && typeof areaPlugin.resize === 'function') {
          areaPlugin.resize();
        }
        // Some plugins emit layout after a short delay
        setTimeout(() => {
          try {
            if (areaPlugin && typeof areaPlugin.update === 'function') areaPlugin.update();
          } catch (e) {
            console.warn('areaPlugin.update error', e);
          }
        }, 50);
      } catch (e) {
        console.warn('Erro ao forçar atualização da área:', e);
      }
      // Debug overlay
      try {
        const overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.left = '8px';
        overlay.style.top = '8px';
        overlay.style.padding = '6px 10px';
        overlay.style.background = 'rgba(0,0,0,0.6)';
        overlay.style.color = '#fff';
        overlay.style.zIndex = 9999;
        overlay.innerText = `editor nodes: ${editor.nodes.length}`;
        container.appendChild(overlay);
      } catch (e) {
        console.warn('erro overlay', e);
      }

      return editor;
    console.log("Nodes adicionados:", editor.nodes.map((n) => n.name || n.id));

    return editor;
  });

  return <div ref={ref} style={{ width: "100vw", height: "100vh", background: "#f4f4f4" }} />;
}
