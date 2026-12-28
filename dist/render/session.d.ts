import { type Buffer, type Device, type f32, type Frame } from "typeshade/runtime";
/** Own TypePlot's handles; delegate storage, pooling and execution to TypeShade. */
export declare class RenderSession {
    readonly device: Device;
    private readonly scope;
    private readonly completion;
    private readonly arrays;
    private retirement?;
    constructor(device: Device, win: Window);
    run<T>(work: () => T | Promise<T>): Promise<T>;
    array(value: Float32Array): Buffer<f32>;
    release(handle: Buffer<f32>): void;
    present(frame: Frame): Promise<void>;
    retire(releasePlotResources: () => void | Promise<void>): Promise<void>;
}
