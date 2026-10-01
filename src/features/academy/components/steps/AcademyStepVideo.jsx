// src/features/academy/components/steps/AcademyStepVideo.jsx
// Passo de vídeo da Academy: o mesmo EventStepVideo das edições (abas
// link/upload, prévia do embed, faxina do arquivo ao trocar de origem),
// só com a pasta do Storage e o texto de introdução próprios.
import EventStepVideo from '../../../events/components/steps/EventStepVideo.jsx';

export default function AcademyStepVideo({ register, errors, watch, setValue, onUploadingChange }) {
  return (
    <EventStepVideo
      register={register}
      errors={errors}
      watch={watch}
      setValue={setValue}
      onUploadingChange={onUploadingChange}
      uploadPath="academy/video/main"
      description="Seção de vídeo da página Academy, exibida logo abaixo dos cards de apresentação. Deixe em branco para não exibir esta seção."
    />
  );
}
