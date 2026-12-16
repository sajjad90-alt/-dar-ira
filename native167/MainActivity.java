package iq.dariraq.designer;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PlanVoicePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
