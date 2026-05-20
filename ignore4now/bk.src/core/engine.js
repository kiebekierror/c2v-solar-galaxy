// ===============================
// Dual Pipeline Engine
// Browser + Node coordination
// ===============================

export const Engine = {

    listeners: [],

    on(event, fn) {
        this.listeners.push({ event, fn });
    },

    emit(event, data) {
        this.listeners
            .filter(l => l.event === event)
            .forEach(l => l.fn(data));
    },

    async export(payload) {

        // 1. start browser render
        this.emit("browser:start", payload);

        // 2. trigger node render
        await fetch("http://localhost:3000/render", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        this.emit("node:start");
    }
};
