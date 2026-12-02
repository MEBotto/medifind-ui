import { baseApi, type RequestSessionOwner } from "@/services/baseApi";
import { privateMediaEndpoint } from "./mediaPaths";
interface ReadImageInput {
  endpoint: string;
  owner: RequestSessionOwner;
  receive: (blob: Blob) => void;
}
export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    readPrivateImage: builder.mutation<boolean, ReadImageInput>({
      async queryFn({ endpoint, owner, receive }, api, _options, baseQuery) {
        if (privateMediaEndpoint("/api" + endpoint) !== endpoint) {
          return {
            error: { status: "CUSTOM_ERROR", error: "Invalid media endpoint" },
          };
        }
        const result = await baseQuery({
          url: endpoint,
          sessionOwner: owner,
          cache: "no-store",
          responseHandler: async (response) =>
            response.ok ? response.blob() : response.json().catch(() => null),
        });
        if (result.error) return { error: result.error };
        if (
          api.signal.aborted ||
          !(result.data instanceof Blob) ||
          result.data.type !== "image/webp"
        ) {
          return {
            error: { status: "CUSTOM_ERROR", error: "Invalid image response" },
          };
        }
        receive(result.data);
        return { data: true };
      },
    }),
  }),
});
