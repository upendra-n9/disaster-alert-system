import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { RegistrationFormData } from "@/types";

export const useRegisterUser = () => {
    return useMutation({
        mutationFn: async (data: RegistrationFormData) => {
            const response = await api.post("/auth/signup", data);
            return response; // Return full response including alert data
        },
    });
};
