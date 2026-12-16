package iq.dariraq.designer;
import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

@CapacitorPlugin(name="PlanVoice")
public class PlanVoicePlugin extends Plugin {
    @PluginMethod public void listen(PluginCall call) {
        Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        it.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"ar-IQ");
        it.putExtra(RecognizerIntent.EXTRA_PROMPT,"شنو تريد تغيّر بالبلان؟");
        it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
        try {startActivityForResult(call,it,"heard");}
        catch(Exception ex){call.reject("استخدم إملاء لوحة المفاتيح. لا يتوفر تطبيق للتعرّف على الصوت.");}
    }
    @ActivityCallback private void heard(PluginCall call, ActivityResult response) {
        if(call==null)return;
        Intent data=response.getData();
        ArrayList<String> words=data==null?null:data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if(response.getResultCode()!=Activity.RESULT_OK||words==null||words.isEmpty()){call.reject("لم يُسجّل طلب صوتي.");return;}
        JSObject result=new JSObject();
        result.put("text",words.get(0));call.resolve(result);
    }
}
